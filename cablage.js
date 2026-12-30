/* « Câblage pas à pas » pour débutant (version 9.40) : une connexion par étape, à cocher au fur et à mesure ; chaque
   résistance expliquée patte par patte avec son code couleur ; dessin réaliste du montage d'essai (carte, plaque d'essai,
   fils Dupont, résistances, capteurs) où l'étape en cours est mise en évidence ; version « sans plaque » (points à réunir).
   S'appuie sur CARTE.essai (plan de la plaque d'essai, carte.js). */
(function (G) {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const NETNOM = { "+5V": "5 V", "+3V3": "3,3 V", GND: "GND", "+12V": "12 V", "+24V": "24 V" };
  const brNom = (n) => NETNOM[n] || (/^GPIO/.test(n) ? "GPIO " + n.slice(4) : /^(MES|MID|SER)/.test(n) ? "point " + n : n);
  const nomCourt = (t) => String(t || "").split(" (")[0];
  const guil = (t) => "« " + esc(nomCourt(t)) + " »";
  const estAlim = (n) => n === "+5V" || n === "+3V3" || n === "+12V" || n === "+24V";
  const COUL_FIL = /^(rouge|noir|jaune|bleu|vert|blanc|marron|orange|gris|violet)\b/i;
  const couleurDe = (lab) => { const m = COUL_FIL.exec(String(lab || "").trim()); return m ? m[1].toLowerCase() : null; };
  const HEX = { noir: "#1f1f1f", marron: "#7b3f00", rouge: "#e03131", orange: "#f76707", jaune: "#f5c400", vert: "#2f9e44", bleu: "#1c7ed6", violet: "#7048e8", gris: "#868e96", blanc: "#f1f3f5", or: "#c9a227" };

  // ---------- code couleur des résistances ----------
  const CC = ["noir", "marron", "rouge", "orange", "jaune", "vert", "bleu", "violet", "gris", "blanc"];
  function ohms(v) { const m = /^([\d.]+)\s*([kM]?)$/.exec(String(v).replace(",", ".").trim()); return m ? Math.round(parseFloat(m[1]) * (m[2] === "k" ? 1e3 : m[2] === "M" ? 1e6 : 1)) : null; }
  function anneaux(v) {
    const o = ohms(v); if (!o || o < 100) return null;
    const e = String(o).length - 1, d2 = Math.round(o / Math.pow(10, e - 1)), d3 = Math.round(o / Math.pow(10, e - 2));
    if (d2 > 99 || d3 > 999) return null;
    return { q4: [CC[Math.floor(d2 / 10)], CC[d2 % 10], CC[e - 1], "or"], q5: [CC[Math.floor(d3 / 100)], CC[Math.floor(d3 / 10) % 10], CC[d3 % 10], CC[e - 2], "marron"] };
  }
  const valTxt = (v) => String(v).replace(".", ",").replace("k", " kΩ").replace("M", " MΩ") + (/[kM]$/.test(v) ? "" : " Ω");
  const capTxt = (v) => String(v).replace("uF", " µF").replace("nF", " nF").replace("pF", " pF");
  const capCode = (v) => { const m = /^([\d.]+)\s*(u|n|p)F$/.exec(String(v)); if (!m) return ""; const pf = Math.round(parseFloat(m[1]) * (m[2] === "u" ? 1e6 : m[2] === "n" ? 1e3 : 1)); if (pf < 10) return ""; const e = String(pf).length - 2, d = Math.round(pf / Math.pow(10, e)); return String(d) + String(e); };
  // petite résistance dessinée (corps beige à 4 anneaux ou bleu à 5 anneaux)
  function resSVG(bands, bleu, w) {
    w = w || 92; const L = w, b0 = L * 0.3, bw = L * 0.4;
    let s = `<svg class="cab-res" viewBox="0 0 ${L} 20" width="${L}" height="20" aria-hidden="true"><line x1="0" y1="10" x2="${L}" y2="10" stroke="#9aa0a6" stroke-width="1.6"/><rect x="${b0}" y="3" width="${bw}" height="14" rx="5" fill="${bleu ? "#7fb2e5" : "#e8d1a1"}" stroke="#8a7a5a" stroke-width=".6"/>`;
    const n = bands.length, pas = bw / (n + 1.6);
    bands.forEach((c, i) => { const x = b0 + pas * (i + 0.8) + (i === n - 1 ? pas * 0.6 : 0); s += `<rect x="${x.toFixed(1)}" y="3" width="${(pas * 0.55).toFixed(1)}" height="14" fill="${HEX[c]}"${c === "blanc" ? ' stroke="#bbb" stroke-width=".4"' : ""}/>`; });
    return s + "</svg>";
  }
  function codeCouleurHTML(v) {
    const a = anneaux(v); if (!a) return "";
    return `<span class="cab-cc"><span>${resSVG(a.q4)}<br><small>beige, 4 anneaux : <b>${a.q4.join(", ")}</b></small></span><span>${resSVG(a.q5, true)}<br><small>bleue, 5 anneaux : <b>${a.q5.join(", ")}</b></small></span></span>`;
  }
  // rôle d'une résistance ou d'un condensateur, en clair
  function roleDe(x, ES, nomsSur) {
    const a = x.a, b = x.b, sig = [a, b].find((n) => !estAlim(n) && n !== "GND"), autre = sig === a ? b : a;
    if (x.kind === "C") return `<b>Condensateur de filtrage</b> : il absorbe les parasites. Il n'a pas de sens : n'importe quelle patte d'un côté ou de l'autre.`;
    if (x.kind === "CP") return `<b>Condensateur chimique</b> : il a un <b>SENS</b>. La patte la plus courte, du côté de la bande claire marquée « − », va vers GND. À l'envers, il peut chauffer ou gonfler.`;
    if (!sig) return "";
    if (/^SER/.test(sig) || /^SER/.test(autre)) return `<b>Résistance en série</b> : elle limite le courant (par exemple dans une LED) ; sans elle, la LED ou la broche de la carte peut griller.`;
    if (/^(MES|MID)/.test(sig) || /^(MES|MID)/.test(autre)) return `<b>Pont diviseur</b> (deux résistances) : il réduit la tension mesurée pour qu'elle ne dépasse jamais 3,3 V sur l'entrée de la carte. Respecte bien quelle résistance va où.`;
    const u = nomsSur(sig), ds = u.some((t) => /DS18B20/i.test(t)), qui = u.length ? "« " + esc(String(u[0]).replace(/ \([^)]*\)$/, "")) + " »" : "le capteur";
    if (estAlim(autre)) return `<b>Résistance de tirage</b> (« pull-up ») : elle relie le ${esc(brNom(sig))} au ${esc(NETNOM[autre])}. Au repos, elle maintient le signal en haut ; ${qui} le ramène à 0 V pour « parler ». Sans elle, la lecture est fausse ou impossible${ds ? " (la sonde affiche −127 °C ou « sonde absente »)" : ""}.`;
    if (autre === "GND") return `<b>Résistance de rappel</b> (« pull-down ») : elle maintient le ${esc(brNom(sig))} à 0 V au repos ; sans elle, l'entrée « flotte » et la carte voit des signaux fantômes.`;
    return "";
  }

  // ---------- broches de la carte programmable, en clair ----------
  const SPECIAL_ESP = { 1: "TX", 3: "RX", 21: "SDA", 22: "SCL", 36: "VP", 39: "VN", 16: "RX2", 17: "TX2" };
  function brocheTxt(br, ES) {
    if (br === "GND") return `<b>GND</b> (n'importe laquelle des broches GND)`;
    if (br === "3V3") return `<b>3V3</b> (écrite 3V3 ou 3.3V : c'est une sortie 3,3 V de la carte)`;
    if (br === "5V") return `<b>5V</b> (écrite 5V${ES.m === "esp32" || ES.m === "cable" ? " ou VIN" : " ou +5V"})`;
    const g = /^GPIO\s*(\d+)$/.exec(br);
    if (g) { const n = g[1], sp = SPECIAL_ESP[n]; return `<b>GPIO ${n}</b> (écrite ${n}, D${n}, G${n} ou IO${n} selon la carte${sp ? " ; parfois " + sp : ""})`; }
    if (/^A[4-5]$/.test(br) && ES.m === "nano") return `<b>${esc(br)}</b> (${br === "A4" ? "c'est aussi SDA" : "c'est aussi SCL"})`;
    return `<b>${esc(br)}</b>`;
  }

  // ---------- le guide : étapes sur plaque d'essai, étapes sans plaque, dessin ----------
  function guide(B, LIB) {
    const CARTE = G.CARTE; if (!CARTE || !CARTE.essai) return { ok: false, raison: "module absent" };
    const ES = CARTE.essai(B, LIB); if (!ES.ok) return ES;
    if (!ES.items.some((it) => it.pins.length)) return { ok: false, raison: "Rien à câbler : la carte seule suffit." };
    const mcu = ES.mcu, itemsByRef = {}; ES.items.forEach((it) => { itemsByRef[it.ref] = it; });
    const nn = (net) => { if (ES.netNoms && ES.netNoms[net]) return ES.netNoms[net]; if (!/^(MES|MID|SER)/.test(net)) return brNom(net); if (/^MID/.test(net)) return "point milieu du pont"; const p0 = []; ES.items.forEach((it) => it.pins.forEach((p) => { if (p.net === net) p0.push(p.lab); })); return /^SER/.test(net) ? "point entre la résistance et " + (p0[0] ? "« " + p0[0] + " »" : "le composant") : "point « " + (p0[0] || net) + " »"; };
    const nomsSur = (net) => { const L = []; ES.items.forEach((it) => it.pins.forEach((p) => { if (p.net === net) L.push(it.typ === "ic" ? "patte " + p.lab + " du " + nomCourt(it.titre) : nomCourt(it.titre) + " (" + p.lab + ")"); })); return L; };
    const leN = (n) => ES.netNoms && ES.netNoms[n] ? "« " + esc(ES.netNoms[n]) + " »" : "le " + esc(nn(n));
    const de = (t) => String(t).replace(/^le /, "du ").replace(/^la /, "de la ");
    // couleurs des fils par liaison (celle du fil du capteur quand il en a une)
    const coulNet = { GND: ["noir", HEX.noir], "+5V": ["rouge", HEX.rouge], "+3V3": ["rouge ou orange", "#f08c00"], "+12V": ["rouge", "#c92a2a"], "+24V": ["rouge", "#a61e4d"] }, prises = new Set();
    ES.items.forEach((it) => it.pins.forEach((p) => { const c = couleurDe(p.lab); if (c && !coulNet[p.net] && c !== "rouge" && c !== "noir") { coulNet[p.net] = [c, HEX[c]]; prises.add(c); } }));
    const PAL = ["jaune", "vert", "bleu", "violet", "blanc", "marron", "gris", "orange"]; let ip = 0;
    const coul = (net) => { if (!coulNet[net]) { let c = PAL[ip % PAL.length], k = 0; while (prises.has(c) && k++ < PAL.length) { ip++; c = PAL[ip % PAL.length]; } ip++; prises.add(c); coulNet[net] = [c, HEX[c]]; } return coulNet[net]; };
    ES.volant.forEach((v) => coul(v.net));
    // ---------- étapes sur plaque d'essai ----------
    const E = [], num = { fil: [], mod: {} }, occ = {}, railAlim = {};
    const estRailQ = (q) => q && /^[hb][pm]$/.test(q.r);
    const zk = (q) => estRailQ(q) ? q.r : q.c + (q.r <= "e" ? "H" : "B");
    const liste = (L) => L.length <= 3 ? L.join(", ") : L.slice(0, 3).join(", ") + "…";
    const ptTxt = (q) => {
      if (!q || q.r == null) return `le fil du <b>${esc((q && q.t) || "12 V")}</b>, hors de la plaque d'essai (à raccorder en dernier, avec l'alimentation ${/24/.test((q && q.t) || "") ? "24 V" : "12 V"} débranchée)`;
      if (estRailQ(q)) { const bas = q.r[0] === "b", moins = q.r[1] === "m", net = moins ? "GND" : bas ? ES.railB : ES.railH;
        return `le <b>rail ${moins ? "−" : "+"} du ${bas ? "bas" : "haut"}</b> (ligne ${moins ? "bleue" : "rouge"}, ${moins ? "GND" : NETNOM[net]})`; }
      const cm = q.r <= "e" && ES.colMod[q.c], ci = ES.colIC && ES.colIC[q.c + (q.r <= "e" ? "H" : "B")];
      return `le trou <b>${q.r}</b> de la <b>colonne ${q.c + 1}</b>${cm ? ` (colonne de la broche <b>${esc(cm.lab)}</b> de ${guil(cm.titre)})` : ci ? ` (colonne de la <b>patte ${ci.num} du ${esc(ci.nom)}</b> : ${esc(ci.nomPin)})` : ""}`;
    };
    const aPt = (q) => ptTxt(q).replace(/^le /, "au ");
    const jambe = (q, t) => q && q.r == null ? "se raccorde " + aPt(q) : "dans " + ptTxt(q) + (t ? " —" + t : "");
    let colExpl = false, coupeRail = false;
    const railNet = (r) => r[1] === "m" ? "GND" : r[0] === "b" ? ES.railB : ES.railH;
    // ce qui arrive déjà au même endroit ; « quoi » est ajouté à la liste
    const deja = (q, quoi, net) => {
      if (!q || q.r == null) return "";
      const k = zk(q), L = occ[k] || (occ[k] = []); let t = "";
      if (estRailQ(q)) { const r = q.r; t = railAlim[r] ? ` Ce rail est déjà ${r[1] === "m" ? "la masse (GND)" : "au " + esc(NETNOM[railNet(r)])} de la carte (étape ${railAlim[r]}) : n'importe quel trou libre de la ligne convient.` : " N'importe quel trou libre de la ligne convient."; }
      else if (L.length) { t = colExpl ? ` Dans cette colonne, il y a déjà ${esc(liste(L))} : ils sont donc reliés ensemble.` : ` Dans cette colonne, il y a déjà ${esc(liste(L))}. Les 5 trous ${q.r <= "e" ? "a-b-c-d-e" : "f-g-h-i-j"} d'une colonne sont reliés entre eux à l'intérieur de la plaque : tout ce qui est planté dans ces 5 trous se retrouve relié ensemble.`; colExpl = true; }
      else if (!estRailQ(q) && net && !estAlim(net) && net !== "GND") t = /^(MES|MID|SER)/.test(net) || (ES.netNoms && ES.netNoms[net]) ? ` Cette colonne devient le <b>${esc(nn(net))}</b> : tout ce qui doit y être relié se branche dans les trous ${q.r <= "e" ? "a à e" : "f à j"} de la colonne ${q.c + 1}.` : ` Cette colonne devient le point de rendez-vous du <b>${esc(nn(net))}</b> : tout ce qui doit être relié au ${esc(nn(net))} se branche dans les trous ${q.r <= "e" ? "a à e" : "f à j"} de la colonne ${q.c + 1}.`;
      L.push(quoi); return t;
    };
    const etape = (o) => { o.n = E.length + 1; E.push(o); return o.n; };
    // 1. modules enfichés
    ES.modules.forEach((m) => {
      const c1 = m.c0 + 1, c2 = m.c0 + m.pins.length, n = E.length + 1;
      const ordre = m.pins.map((p) => `${esc(p.lab)} en colonne ${p.col + 1}`).join(", ");
      m.pins.forEach((p) => { (occ[p.col + "H"] = occ[p.col + "H"] || []).push(`la broche ${p.lab} de « ${nomCourt(m.titre)} » (étape ${n})`); });
      num.mod[m.ref] = etape({ type: "module", mod: m.ref, zones: [{ c0: m.c0, c1: m.c0 + m.pins.length - 1, demi: "H" }],
        titre: `Enficher ${guil(m.titre)}`,
        html: `Plante le module ${guil(m.titre)} dans la plaque : ses ${m.pins.length} broches dans la rangée <b>a</b>, colonnes <b>${c1} à ${c2}</b> (${ordre}). Chaque broche se prolonge alors dans les trous b, c, d, e de sa colonne : c'est là qu'arriveront ses fils.`,
        att: `Lis les lettres imprimées à côté des broches de TON module : si elles sont dans un autre ordre, plante-le quand même au même endroit, puis suis le NOM de la broche dans les étapes suivantes (« colonne de la broche VCC… ») plutôt que le numéro de colonne. Si ses broches sont livrées à part (barrette non soudée), il faut d'abord les souder.` });
    });
    // 1 bis. circuits intégrés à cheval sur la rainure (encoche à droite)
    num.ic = {};
    (ES.ics || []).forEach((ic) => {
      const n = E.length + 1, c1 = ic.c0 + 1, c4 = ic.c0 + 4;
      ic.pins.forEach((pp) => { (occ[pp.col + (pp.row === "e" ? "H" : "B")] = occ[pp.col + (pp.row === "e" ? "H" : "B")] || []).push(`la patte ${pp.num} du ${ic.nom} (étape ${n})`); });
      const liste = ic.pins.slice().sort((a, b) => a.num - b.num).map((pp) => `<li>patte <b>${pp.num}</b> (colonne ${pp.col + 1}, rangée ${pp.row}) : ${esc(pp.nom || "—")}</li>`).join("");
      num.ic[ic.ref] = etape({ type: "ic", ic: ic.ref, zones: [{ c0: ic.c0, c1: ic.c0 + 3, demi: "H" }, { c0: ic.c0, c1: ic.c0 + 3, demi: "B" }],
        titre: `Planter le ${esc(ic.nom)} (${esc(ic.ref)})`,
        html: `Plante le circuit intégré <b>${esc(ic.nom)}</b> (repère ${esc(ic.ref)}) <b>à cheval sur la rainure du milieu</b>, dans les colonnes <b>${c1} à ${c4}</b> : 4 pattes dans la rangée <b>e</b>, 4 pattes dans la rangée <b>f</b>. <b>L'encoche</b> (le petit creux en demi-lune à un bout du boîtier) <b>tournée vers la droite</b> : la patte 1, marquée d'un petit rond, se retrouve en haut à droite (rangée e, colonne ${c4}). Chaque patte se prolonge dans les 4 autres trous de sa colonne (a à d en haut, g à j en bas) : c'est là qu'arriveront ses fils.<ul class="cab-pts">${liste}</ul>`,
        att: "Un circuit intégré a un sens : à l'envers, il chauffe et grille dès la mise sous tension. Ses pattes sont souvent un peu écartées : pose-le sur le côté et appuie doucement sur la table pour les redresser, puis enfonce-le bien droit, sans forcer." });
    });
    // 2. fils, dans l'ordre du plan
    let astuceFil = false;
    ES.fils.forEach((f, i) => {
      const q0 = (f.pts || [])[0], q1 = (f.pts || [])[1], cN = coul(f.net), o = { type: f.type, fil: i, net: f.net, zones: [] };
      const zone = (q) => { if (!q || q.r == null) return; if (estRailQ(q)) o.zones.push({ rail: q.r }); else o.zones.push({ c0: q.c, c1: q.c, demi: q.r <= "e" ? "H" : "B" }); };
      const n = E.length + 1;
      if (f.type === "dupont" && f.mcu) {
        const br = f.mcu, net = f.net, rail = estRailQ(q0);
        o.titre = `Fil ${esc(br)} de la carte → ${rail ? "rail" : "plaque"}`;
        const d = deja(q0, `le fil ${br} de la carte (étape ${n})`, net);
        o.html = `Prends un <b>fil Dupont mâle-femelle</b>${cN ? ` (${esc(cN[0])} si tu en as)` : ""}. Enfile le bout <b>femelle</b> (le trou) sur la broche ${brocheTxt(br, ES)} de l'${esc(mcu)}. Enfonce le bout <b>mâle</b> (la pointe) dans ${ptTxt(q0)}.${d}`;
        o.pq = net === "GND" ? "La masse (GND) est commune à tout le montage : c'est le retour du courant de chaque capteur." : estAlim(net) && !rail ? `Cette colonne devient le point ${NETNOM[net]} de la carte : ce qui doit être relié au ${NETNOM[net]} se branche dans ses autres trous.` : estAlim(net) ? `Ce rail devient le ${NETNOM[net]} qui alimente les modules et capteurs.` : nomsSur(net).length ? `Ce fil porte le signal ${esc(nn(net))} vers : ${esc(nomsSur(net).join(", "))}.` : "";
        if (rail) railAlim[q0.r] = railAlim[q0.r] || n;
        zone(q0);
      } else if (f.type === "strap" && f.rails) {
        const moins = f.net === "GND";
        o.titre = `Relier les deux rails ${moins ? "−" : "+"}`;
        o.html = `Avec un <b>strap</b> (petit fil rigide) ou un <b>fil Dupont mâle-mâle</b>${moins ? " (noir si possible)" : ""}, relie le <b>rail ${moins ? "−" : "+"} du haut</b> au <b>rail ${moins ? "−" : "+"} du bas</b>, à un bout de la plaque.`;
        o.pq = `À l'intérieur de la plaque, les rails du haut et ceux du bas ne sont pas reliés : ce fil donne ${moins ? "la masse (GND)" : "le " + esc(NETNOM[f.net])} au rail du bas aussi.`;
        if (!coupeRail) { coupeRail = true; o.att = "Si la ligne rouge ou bleue de ta plaque est coupée au milieu, les deux moitiés du rail ne sont pas reliées : ajoute un petit fil par-dessus la coupure."; }
        const rH = moins ? "hm" : "hp", rB = moins ? "bm" : "bp"; if (railAlim[rH]) railAlim[rB] = railAlim[rB] || n;
        o.zones.push({ rail: rH }, { rail: rB });
      } else if (f.type === "strap" && f.ic) {
        const qui = `la <b>patte ${f.num} du ${esc(f.icNom)}</b>`;
        if (estRailQ(q1)) {
          o.titre = `${esc(f.icNom)} : patte ${f.num} → ${f.net === "GND" ? "masse" : "+ " + esc(NETNOM[f.net] || "")}`;
          const d = deja(q1, `la patte ${f.num} du ${f.icNom} (étape ${n})`, f.net);
          o.html = `Avec un <b>strap</b> (petit fil rigide) ou un <b>fil Dupont mâle-mâle</b>, relie ${ptTxt(q0)} ${aPt(q1)}.${d}`;
          o.pq = f.net === "GND" ? `C'est la masse du ${esc(f.icNom)} (${esc(f.nomPin)}).` : `C'est l'alimentation du ${esc(f.icNom)} (${esc(f.nomPin)}).`;
        } else {
          o.titre = `${esc(f.icNom)} : patte ${f.num} → ${esc(nn(f.net))}`;
          o.html = `Avec un <b>strap</b> ou un <b>fil Dupont mâle-mâle</b>, relie ${ptTxt(q0)} ${aPt(q1)} : ${qui} est ainsi reliée à <b>${leN(f.net).replace(/^le /, "")}</b>.`;
          deja(q1, `le strap de la patte ${f.num} du ${f.icNom} (étape ${n})`, f.net);
        }
        zone(q0); zone(q1);
      } else if (f.type === "strap") {
        const cmA = ES.colMod[q0 && q0.c], lab = f.lab || (cmA && cmA.lab) || "";
        const tA = `le trou <b>${q0.r}</b> de la <b>colonne ${q0.c + 1}</b> (broche <b>${esc(lab)}</b> de ${guil(cmA ? cmA.titre : "")})`;
        if (estRailQ(q1)) {
          o.titre = `${esc(nomCourt(cmA ? cmA.titre : ""))} : ${esc(lab)} → rail`;
          const d = deja(q1, `la broche ${lab} de « ${nomCourt(cmA ? cmA.titre : "")} » (étape ${n})`, f.net);
          o.html = `Avec un <b>strap</b> (petit fil rigide) ou un <b>fil Dupont mâle-mâle</b>, relie ${tA} ${aPt(q1)}.${d}`;
          o.pq = f.net === "GND" ? `${guil(cmA ? cmA.titre : "")} reçoit ainsi sa masse (GND).` : `${guil(cmA ? cmA.titre : "")} est ainsi alimenté en ${esc(NETNOM[f.net] || nn(f.net))}.`;
        } else {
          const cmB = ES.colMod[q1 && q1.c];
          o.titre = `Relier les deux ${esc(nn(f.net))}`;
          o.html = `Avec un <b>strap</b>, relie ${tA} au trou <b>${q1.r}</b> de la <b>colonne ${q1.c + 1}</b>${cmB ? ` (broche <b>${esc(cmB.lab)}</b> de ${guil(cmB.titre)})` : ""} : ces deux broches sont ainsi reliées (${esc(nn(f.net))}).`;
          deja(q1, `la broche ${lab} (étape ${n})`, f.net);
        }
        zone(q0); zone(q1);
      } else if ((f.type === "fil" || f.type === "dupont") && f.item) {
        const c = couleurDe(f.lab), it = f.titre;
        const quoi = c ? `le fil ${f.lab.split(" ")[0]} de « ${nomCourt(it)} » (étape ${n})` : `la broche ${f.lab} de « ${nomCourt(it)} » (étape ${n})`;
        const d = deja(q0, quoi, f.net);
        if (c) {
          o.titre = `${esc(nomCourt(it))} : fil ${esc(c)}`;
          o.html = `Enfonce le <b>fil ${esc(f.lab)}</b> de ${guil(it)} dans ${ptTxt(q0)}.${d}`;
          if (!astuceFil) { astuceFil = true; o.att = `Les fils souples d'une sonde entrent mal dans la plaque : torsade bien le bout, ou étame-le (une goutte de soudure), ou visse-le dans un petit bornier à vis enfichable.${/DS18B20/i.test(it) ? " Il existe aussi un petit adaptateur pour sonde DS18B20 (bornier à vis + résistance 4,7 kΩ déjà soudée) : avec lui, pas de résistance à ajouter." : ""}`; }
        } else if (f.prise) {
          o.titre = `${esc(nomCourt(it))} : prise ${esc(f.lab)} → plaque`;
          o.html = `Prends un <b>fil Dupont mâle-mâle</b>${cN ? ` (${esc(cN[0])} si tu en as)` : ""} : un bout dans la <b>prise ${esc(f.lab)}</b> de ${guil(it)} (là où s'enfiche habituellement la broche ${esc(f.lab)}), l'autre bout dans ${ptTxt(q0)}.${d}`;
        } else {
          o.titre = `${esc(nomCourt(it))} : ${esc(f.lab)} → plaque`;
          o.html = `Prends un <b>fil Dupont mâle-femelle</b>${cN ? ` (${esc(cN[0])} si tu en as)` : ""} : bout <b>femelle</b> sur la broche <b>${esc(f.lab)}</b> de ${guil(it)}, bout <b>mâle</b> dans ${ptTxt(q0)}.${d}`;
        }
        o.pq = f.prise ? (f.net === "GND" ? "C'est la masse commune." : `La carte, branchée en USB, fournit le ${esc(NETNOM[f.net] || "")} à toute la plaque.`) : f.net === "GND" ? "C'est la masse (GND) du capteur." : estAlim(f.net) ? `C'est l'alimentation (${esc(NETNOM[f.net])}) du capteur.` : /^(MES|MID|SER)/.test(f.net) ? "C'est un point de mesure (avec les résistances posées plus loin)." : ES.netNoms && ES.netNoms[f.net] ? `Ce fil arrive au ${esc(nn(f.net)).replace(/^point /, "point ")}.` : `Ce fil rejoint le ${esc(nn(f.net))} de la carte.`;
        zone(q0);
      } else if (f.type === "composant" && f.res) {
        const x = f.res, R = x.kind === "R", nomC = (R ? "la résistance " + valTxt(x.val) : "le condensateur " + capTxt(x.val)) + (x.circ && x.ref ? " (" + x.ref + ")" : "");
        const t0 = deja(q0, `une patte ${de(nomC)} (étape ${n})`, x.a), t1 = deja(q1, `l'autre patte ${de(nomC)} (étape ${n})`, x.b);
        const cc = R ? anneaux(x.val) : null;
        o.titre = x.circ && x.ref ? `Poser ${esc(x.ref)} : ${R ? esc(valTxt(x.val)) : "condensateur " + esc(capTxt(x.val))}` : `Poser ${esc(nomC)}`;
        const proches = q0 && q1 && q0.r != null && q1.r != null && Math.abs(q0.c - q1.c) <= 1 && (q0.r <= "e") === (q1.r <= "e") && !estRailQ(q0) && !estRailQ(q1);
        o.html = (R ? `Prends <b>${esc(nomC)}</b>${cc ? ` : anneaux <b>${cc.q4.slice(0, 3).join(", ")}</b>, puis or (sur une résistance bleue à 5 anneaux : <b>${cc.q5.slice(0, 4).join(", ")}</b>, puis marron)` : ""}. ${codeCouleurHTML(x.val)}` : `Prends <b>${esc(nomC)}</b>${capCode(x.val) ? ` (marqué « ${capCode(x.val)} »${/pF$/.test(x.val) && +parseFloat(x.val) < 100 ? ` ou « ${parseInt(x.val, 10)} »` : ""})` : ""}. `) + 
          (proches ? "Ses deux trous sont côte à côte : mets-le <b>debout</b>, une patte repliée le long du corps, puis :" : "Plie ses deux pattes à angle droit, puis :") + `<br>• <b>une patte</b> ${jambe(q0, t0)}<br>• <b>l'autre patte</b> ${jambe(q1, t1)}<br>` +
          (R ? `Une résistance n'a pas de sens : peu importe quelle patte va où. Résultat : elle relie <b>${leN(x.a)}</b> et <b>${leN(x.b)}</b>.` : x.kind === "CP" ? `<b>Attention au sens</b> : la patte « − » (la plus courte, côté bande claire) va du côté <b>${esc(nn(x.b === "GND" ? x.b : x.a === "GND" ? x.a : x.b))}</b>.` : `Résultat : il relie <b>${leN(x.a)}</b> et <b>${leN(x.b)}</b>.`);
        o.pq = x.role ? esc(x.role) : roleDe(x, ES, nomsSur);
        o.pqHtml = true;
        zone(q0); zone(q1);
      } else if (f.type === "volant" && f.mod) {   // broche 12 V (ou 24 V) d'un module enfiché (ex. VM d'un driver de moteur)
        const VV = NETNOM[f.net] || "12 V";
        const cap = /\(([\d,.]+\s*[µu]F)\)/.exec(f.labLong || "");
        o.titre = `Plus tard : ${esc(nomCourt(f.titre))}, broche ${esc(f.lab)} (${VV})`;
        o.html = `<b>Pas maintenant.</b> La broche <b>${esc(f.lab)}</b> de ${guil(f.titre)} (colonne ${f.col + 1}) recevra le <b>+ ${VV}</b> de l'alimentation${cap ? `, avec son condensateur de <b>${esc(cap[1].replace("uF", "µF"))}</b> tout près du module (patte « − » à GND)` : ""}, en tout dernier et par un fil à part : jamais par un rail de la plaque. Pour le premier essai, laisse-la libre : ${/moteur|TMC|A4988|DRV|L298|pas à pas/i.test(f.titre) ? "le moteur ne tourne pas encore, mais " : ""}la carte, le programme et les autres modules se vérifient déjà.`;
        o.pq = "Le " + VV + " et le courant d'un moteur ne passent pas par les rails ni par les fils fins de la plaque d'essai. Le − de l'alimentation " + VV + " rejoindra le rail − (GND) au même moment : la masse doit être commune.";
      } else if (f.type === "volant") {
        const VV = NETNOM[f.net] || "12 V";
        o.titre = `Plus tard : ${esc(nomCourt(f.titre || f.de))} (${VV})`;
        o.html = `<b>Pas maintenant.</b> ${esc(f.de)} ira sur l'alimentation ${VV}, hors de la plaque d'essai, en tout dernier. Pour le premier essai, laisse-le débranché : les LED des modules suffisent pour vérifier que le programme marche.`;
        o.pq = "Le " + VV + " ne passe jamais par la plaque d'essai (fils et contacts trop fins). La masse de l'alimentation " + VV + " rejoint le rail − (GND) le moment venu.";
      } else return;
      num.fil[i] = etape(o);
    });
    // ---------- sans plaque : une liaison par étape, points à réunir ----------
    const V = [], numV = {};
    const ptVol = (o, v) => {
      if (o.k === "mcu") return { t: `la broche ${brocheTxt(o.br, ES)} de l'${esc(mcu)}`, broche: true };
      if (o.k === "ic") return { t: `la <b>patte ${o.num} du ${esc(o.nom)}</b> (${esc(o.nomPin)})`, broche: false };
      if (o.k === "item") { const c = couleurDe(o.lab); return { t: c ? `le <b>fil ${esc(o.lab)}</b> de ${guil(o.titre)}` : o.prise ? `la <b>prise ${esc(o.lab)}</b> de ${guil(o.titre)}` : `la broche <b>${esc(o.lab)}</b> de ${guil(o.titre)}`, broche: !c && !o.prise }; }
      const x = o.x, nm = (x.kind === "R" ? "la résistance " + valTxt(x.val) : "le condensateur " + capTxt(x.val)) + (x.circ && x.ref ? " " + x.ref : "");
      return { t: `<b>une patte de ${esc(nm)}</b> (l'autre patte va dans la liaison « ${esc(nn(o.autre))} »${x.kind === "CP" ? (o.patte === 2 && x.b === "GND" || o.patte === 1 && x.a === "GND" ? " ; ici, la patte « − »" : " ; ici, la patte « + »") : ""})`, broche: false, res: x };
    };
    ES.volant.forEach((v) => {
      const P = (v.pts2 || []).map((o) => ptVol(o, v)); if (P.length < 2) return;
      const nb = P.length, tous = P.every((p) => p.broche), cN = coul(v.net);
      const comment = nb === 2 && tous ? `un <b>fil Dupont femelle-femelle</b>${cN ? " (" + esc(cN[0]) + " si possible)" : ""}` : `un <b>domino Wago 221 à ${nb <= 3 ? 3 : 5} entrées</b> (ou une épissure soudée + gaine thermorétractable)${P.some((p) => p.broche) ? ". Pour une broche : coupe un fil Dupont femelle-femelle en deux, dénude le bout coupé sur 11 mm, enfile le bout femelle sur la broche et serre le bout dénudé dans le Wago" : ""}${nb > 5 ? ". Plus de 5 points : deux Wago reliés par un bout de fil" : ""}`;
      numV[v.net] = V.length + 1;
      V.push({ n: V.length + 1, net: v.net, titre: `Liaison ${ES.netNoms && ES.netNoms[v.net] ? "« " + esc(ES.netNoms[v.net]) + " »" : esc(nn(v.net))}`, html: `Réunis ensemble ces <b>${nb} points</b> :<ol class="cab-pts">${P.map((p) => `<li>${p.t}</li>`).join("")}</ol>Avec ${comment}.`,
        pq: v.net === "GND" ? "C'est la masse commune : tous les GND se rejoignent." : estAlim(v.net) ? `C'est l'alimentation ${esc(NETNOM[v.net])}.` : `C'est le signal ${esc(nn(v.net))}.` });
    });
    // ---------- vérifications avant de brancher l'USB ----------
    const nFils = E.filter((o) => o.type !== "module" && o.type !== "volant").length;
    const nIC = (ES.ics || []).length;
    const verif = [`Compte : ${nFils} fils et composants posés${ES.modules.length ? ", " + ES.modules.length + " module(s) enfiché(s)" : ""}${nIC ? ", " + nIC + " circuit(s) intégré(s)" : ""}.`,
      "Aucun fil ne relie directement un rail + à un rail − (sinon : court-circuit dès le branchement).",
      nIC ? "Circuits intégrés : encoche à droite, les 8 pattes bien enfoncées (aucune repliée sous le boîtier)." : null,
      ES.has3 && ES.has5 && ES.railH === "+3V3" ? "Les capteurs 3,3 V sont bien sur le rail 3,3 V, jamais sur le 5 V." : null,
      "Chaque pointe est enfoncée franchement : un fil qui bouge = contact incertain.",
      "Branche l'USB : la petite LED de la carte s'allume. Rien ne doit chauffer ni sentir le chaud ; sinon débranche tout de suite et revérifie les étapes une par une."].filter(Boolean);
    const avant = { nDupont: ES.fils.filter((f) => f.type === "dupont").length, nStrap: ES.fils.filter((f) => f.type === "strap").length,
      res: ES.fils.filter((f) => f.type === "composant").map((f) => f.de), mcu, m: ES.m };
    return { ok: true, ES, etapes: E, volant: V, verif, avant, num, coulNet, svg: dessin(ES, num, coulNet, E), notes: ES.notes };
  }

  // ---------- dessin réaliste du montage d'essai ----------
  function dessin(ES, num, coulNet, E) {
    const CARTE = G.CARTE, s = ES.s, YR = ES.YR, NV = ES.NV, X = (c) => 26 + c * s, PAD = 12;
    const cHex = (n) => (coulNet[n] || [null, "#2b8a3e"])[1];
    const MC = CARTE.MCU[ES.m];
    // carte programmable : couchée au-dessus de la plaque, la rangée de broches la plus utilisée tournée vers la plaque
    const nm = (b) => b === "GND" || b === "3V3" || b === "5V" ? b : ES.m === "esp32" ? String(b).replace(/^GPIO\s*/, "") : b;
    const used = ES.fils.filter((f) => f.mcu).map((f) => nm(f.mcu));
    let M;
    if (MC) {
      const cnt = (arr) => used.filter((u) => arr.includes(u)).length, gFace = cnt(MC.g) >= cnt(MC.d);
      const bas = gFace ? MC.g.slice() : MC.d.slice().reverse(), haut = gFace ? MC.d.slice() : MC.g.slice().reverse();
      const np = MC.g.length, L = (np - 1) * s + 30, Wd = MC.ecart * s + 12;
      M = { L, Wd, bas, haut, usbG: gFace, np, esp: ES.m === "esp32" };
    } else {
      const u = [...new Set(used)], L = Math.max(150, u.length * 26 + 40);
      M = { L, Wd: 60, bas: u, haut: [], usbG: true, np: u.length, gen: true };
    }
    // éléments hors plaque (capteurs à fils, modules sur câble), avec les fils qui en partent
    const hors = ES.items.filter((it) => !it.place).map((it) => {
      const F = []; ES.fils.forEach((f, i) => { if (f.item === it.ref && f.type !== "volant" && f.xy && f.xy[0]) F.push(i); });
      return { it, F, sonde: it.pins.length && it.pins.every((p) => couleurDe(p.lab)) };
    }).filter((h) => h.F.length);
    const bbW = ES.W, totW0 = Math.max(bbW, M.L + 40) + 2 * PAD;
    let y = PAD + 14; const mx = PAD + 16, my = y; y += M.Wd + 66; const bx = PAD, by = y; y += ES.H + 54;
    let ix = PAD + 6, iy = y, rowH = 0; const totW = Math.max(totW0, 0);
    hors.forEach((h) => { const w = Math.max(70, h.F.length * 18 + 22, Math.min(104, nomCourt(h.it.titre).length * 2.3 + 14)), hh = h.sonde ? 46 : 38; if (ix + w > totW - PAD && ix > PAD + 6) { ix = PAD + 6; iy += rowH + 26; rowH = 0; } h.x = ix; h.y = iy; h.w = w; h.h = hh; ix += w + 16; rowH = Math.max(rowH, hh); });
    const H = (hors.length ? iy + rowH + 12 : by + ES.H + 12) + PAD;
    const W = totW;
    let o = `<svg xmlns="http://www.w3.org/2000/svg" class="cab-svg" viewBox="0 0 ${W} ${H}" data-w="${W}" style="font-family:sans-serif;background:#f6f3ec;border-radius:8px;border:1px solid #ddd">`;
    o += `<defs><filter id="cabOmb" x="-5%" y="-5%" width="110%" height="120%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.4" flood-opacity=".25"/></filter></defs>`;
    // ---------- plaque d'essai ----------
    const B = (x, y2) => [bx + x, by + y2];
    o += `<g transform="translate(${bx},${by})"><rect x="6" y="4" width="${bbW - 12}" height="${ES.H - 8}" rx="7" fill="#fbfbf8" stroke="#cfcfc6" filter="url(#cabOmb)"/>`;
    const railL = (r, coul2) => `<line x1="${X(0) - 4}" y1="${YR[r] + (r.endsWith("p") ? -5 : 5)}" x2="${X(NV - 1) + 4}" y2="${YR[r] + (r.endsWith("p") ? -5 : 5)}" stroke="${coul2}" stroke-width="1.3"/>`;
    [["hp", "#e03131"], ["hm", "#1c7ed6"], ["bp", "#e03131"], ["bm", "#1c7ed6"]].forEach(([r, c2]) => { o += railL(r, c2); o += `<text x="13" y="${YR[r] + 3}" font-size="9" font-weight="bold" fill="${c2}">${r.endsWith("p") ? "+" : "−"}</text>`;
      for (let c = 0; c < NV; c++) if (c % 6 !== 5) o += `<rect x="${X(c) - 1.4}" y="${YR[r] - 1.4}" width="2.8" height="2.8" rx=".6" fill="#55534d"/>`; });
    o += `<rect x="${X(0) - 5}" y="${(YR.e + YR.f) / 2 - 3.5}" width="${X(NV - 1) - X(0) + 10}" height="7" rx="2" fill="#e6e4da"/>`;
    "abcdefghij".split("").forEach((l) => { o += `<text x="17" y="${YR[l] + 2.2}" font-size="6" fill="#8a877c">${l}</text><text x="${X(NV - 1) + 7}" y="${YR[l] + 2.2}" font-size="6" fill="#8a877c">${l}</text>`; for (let c = 0; c < NV; c++) o += `<rect x="${X(c) - 1.4}" y="${YR[l] - 1.4}" width="2.8" height="2.8" rx=".6" fill="#55534d"/>`; });
    const sousModule = (c) => ES.modules.some((m) => c >= m.c0 - 1 && c <= m.c0 + m.pins.length);
    for (let c = 0; c < NV; c++) if (c === 0 || (c + 1) % 5 === 0) o += (sousModule(c) ? "" : `<text x="${X(c)}" y="${YR.a - 6}" font-size="5.5" text-anchor="middle" fill="#8a877c">${c + 1}</text>`) + `<text x="${X(c)}" y="${YR.j + 9.5}" font-size="5.5" text-anchor="middle" fill="#8a877c">${c + 1}</text>`;
    // points de rendez-vous des signaux (moitié basse)
    const etiq = (n) => { if (!/^(MES|MID|SER)/.test(n)) return brNom(n); if (/^MID/.test(n)) return "milieu"; let l = ""; ES.items.forEach((it) => it.pins.forEach((p) => { if (!l && p.net === n) l = p.lab; })); return l || "mesure"; };
    Object.entries(ES.col).forEach(([n, q]) => { if (q.demi !== "b" || q.ic) return; o += `<text transform="translate(${X(q.c) + 2},${YR.j + 13}) rotate(65)" font-size="5.4" fill="${cHex(n)}" font-weight="bold" stroke="#fbfbf8" stroke-width="1.4" paint-order="stroke">${esc(etiq(n))}</text>`; });
    o += `</g>`;
    // zones mises en évidence (étape en cours)
    const ZST = 'fill="#2f9e44" fill-opacity=".2" stroke="#2f9e44" stroke-width="1.2" stroke-dasharray="3 2" visibility="hidden"';
    const zoneSVG = (z) => {
      if (z.rail) { const yy = by + YR[z.rail]; return `<rect class="cab-z" x="${bx + X(0) - 6}" y="${yy - 5}" width="${X(NV - 1) - X(0) + 12}" height="10" rx="4" ${ZST}/>`; }
      const r0 = z.demi === "H" ? YR.a : YR.f, r1 = z.demi === "H" ? YR.e : YR.j;
      return `<rect class="cab-z" x="${bx + X(z.c0) - 5}" y="${by + r0 - 5.5}" width="${X(z.c1) - X(z.c0) + 10}" height="${r1 - r0 + 11}" rx="4" ${ZST}/>`;
    };
    // ---------- carte programmable ----------
    const pinXY = {};
    {
      const x0 = mx, y0 = my, L = M.L, Wd = M.Wd;
      o += `<text x="${x0}" y="${y0 - 5}" font-size="8" font-weight="bold" fill="#333">${esc(ES.mcu)} — vue de dessus, prise USB à ${M.usbG ? "gauche" : "droite"}</text>`;
      o += `<rect x="${x0}" y="${y0}" width="${L}" height="${Wd}" rx="4" fill="${ES.m === "nano" ? "#1f5fa8" : "#232323"}" filter="url(#cabOmb)"/>`;
      const usbX = M.usbG ? x0 - 6 : x0 + L - 8;
      o += `<rect x="${usbX}" y="${y0 + Wd / 2 - 11}" width="14" height="22" rx="2" fill="#c3c8ce" stroke="#868e96"/>`;
      if (!M.gen) {
        if (ES.m === "esp32") { const mX = M.usbG ? x0 + L - 96 : x0 + 6; o += `<rect x="${mX}" y="${y0 + Wd / 2 - 30}" width="90" height="60" rx="2" fill="#c9ced4" stroke="#9aa0a6"/><rect x="${M.usbG ? mX + 70 : mX}" y="${y0 + Wd / 2 - 30}" width="20" height="60" fill="#262626"/><polyline points="${Array.from({ length: 6 }, (_, k) => `${(M.usbG ? mX + 74 : mX + 4) + (k % 2) * 12},${y0 + Wd / 2 - 24 + k * 9.5}`).join(" ")}" fill="none" stroke="#c9a227" stroke-width="1.6"/><text x="${mX + (M.usbG ? 35 : 55)}" y="${y0 + Wd / 2 + 3}" font-size="7" text-anchor="middle" fill="#495057">ESP32-WROOM</text>`;
          const bX = M.usbG ? x0 + 16 : x0 + L - 24; o += `<rect x="${bX}" y="${y0 + 18}" width="8" height="8" fill="#111" stroke="#777"/><rect x="${bX}" y="${y0 + Wd - 26}" width="8" height="8" fill="#111" stroke="#777"/><text x="${bX + 4}" y="${y0 + 33}" font-size="4.5" fill="#ddd" text-anchor="middle">EN</text><text x="${bX + 4}" y="${y0 + Wd - 29}" font-size="4.5" fill="#ddd" text-anchor="middle">BOOT</text>`; }
        else { const cX = x0 + L / 2 - 14; o += `<rect x="${cX}" y="${y0 + Wd / 2 - 14}" width="28" height="28" fill="#1a1a1a" transform="rotate(45 ${cX + 14} ${y0 + Wd / 2})"/><text x="${cX + 14}" y="${y0 + Wd / 2 + 2}" font-size="5" fill="#bbb" text-anchor="middle">ATmega</text>`; }
      } else o += `<text x="${x0 + L / 2}" y="${y0 + Wd / 2 - 2}" font-size="7" fill="#ddd" text-anchor="middle">${esc(ES.mcu)}</text><text x="${x0 + L / 2}" y="${y0 + Wd / 2 + 8}" font-size="5.5" fill="#bbb" text-anchor="middle">broches : voir la sérigraphie de ta carte</text>`;
      const rangee = (arr, yy, face) => arr.forEach((name, i) => {
        const px = M.gen ? x0 + 24 + i * 26 : x0 + 15 + i * s, u = used.includes(name);
        o += `<rect x="${px - 3.2}" y="${yy - 3.2}" width="6.4" height="6.4" fill="#111"/><rect x="${px - 1.3}" y="${yy - 1.3}" width="2.6" height="2.6" fill="#d4af37"/>`;
        const ly = face ? yy - 6 : yy + 6, lab = M.esp && /^\d+$/.test(name) ? name : name;
        o += `<text transform="translate(${px + 1.8},${ly}) rotate(-90)" font-size="${u ? 5.6 : 4.6}" ${face ? "" : 'text-anchor="end"'} fill="${u ? "#ffd43b" : "#cfd4da"}" font-weight="${u ? "bold" : "normal"}">${esc(lab)}</text>`;
        if (!pinXY[name] || (face && !pinXY[name].face)) pinXY[name] = { x: px, y: yy, face };
      });
      if (M.gen) rangee(M.bas, y0 + Wd - 6, true); else { rangee(M.haut, y0 + 6, false); rangee(M.bas, y0 + Wd - 6, true); }
      // repère « ces broches portent les noms … »
    }
    // ---------- éléments hors plaque ----------
    const itemPin = {};
    hors.forEach((h) => {
      const it = h.it;
      if (h.sonde) { o += `<rect x="${h.x}" y="${h.y + 16}" width="${h.w}" height="${h.h - 16}" rx="5" fill="#e9ecef" stroke="#adb5bd"/><rect x="${h.x + h.w / 2 - 4}" y="${h.y + 6}" width="8" height="12" rx="2" fill="#343a40"/>`; }
      else o += `<rect x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" rx="4" fill="${it.typ === "module" ? "#3b2f7a" : "#1d4e3a"}" filter="url(#cabOmb)"/>`;
      const txt = nomCourt(it.titre), maxc = Math.floor(h.w / 3.6), lignes = [];
      txt.split(" ").forEach((w2) => { const l = lignes[lignes.length - 1]; if (l != null && (l + " " + w2).length <= maxc) lignes[lignes.length - 1] = l + " " + w2; else lignes.push(w2); });
      const L2 = lignes.slice(0, 2); if (lignes.length > 2) L2[1] = (L2[1] + " " + lignes.slice(2).join(" ")).slice(0, maxc - 1) + "…";
      L2.forEach((l, k) => { o += `<text x="${h.x + h.w / 2}" y="${h.y + h.h - 4 - (L2.length - 1 - k) * 7}" font-size="6" text-anchor="middle" fill="${h.sonde ? "#343a40" : "#fff"}" font-weight="bold">${esc(l)}</text>`; });
      h.F.forEach((fi, k) => { const f = ES.fils[fi], px = h.x + 14 + k * 18 + (h.w - (h.F.length * 18 + 22)) / 2, py = h.y + (h.sonde ? 6 : 0);
        itemPin[fi] = { x: px, y: py };
        if (!h.sonde) o += `<rect x="${px - 3}" y="${py - 2}" width="6" height="5" fill="#111"/><rect x="${px - 1.2}" y="${py - 5}" width="2.4" height="4" fill="#d4af37"/><text x="${px}" y="${py + 11}" font-size="5.2" fill="#fff" text-anchor="middle">${esc(String(f.lab).slice(0, 5))}</text>`; });
    });
    // ---------- étapes : modules, composants, fils ----------
    const badge = (x, yy, n) => `<g class="cab-b"><circle cx="${x}" cy="${yy}" r="5.4" fill="#fff" stroke="#212529" stroke-width="1.1"/><text x="${x}" y="${yy + 2.2}" font-size="6.2" text-anchor="middle" font-weight="bold" fill="#212529">${n}</text></g>`;
    const groupe = (n, inner, zones) => `<g class="cab-f" data-n="${n}">${(zones || []).map(zoneSVG).join("")}${inner}</g>`;
    const fiche = (x, yy, coul2, haut2) => `<rect x="${x - 2.4}" y="${haut2 ? yy - 8 : yy + 1}" width="4.8" height="7" rx="1" fill="#1a1a1a"/>`;
    const bez = (p0, p1, p2, p3, t) => { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; };
    const fil = (x1, y1, x2, y2, coul2, c1, c2) => `<path d="M${x1} ${y1} C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${x2} ${y2}" fill="none" stroke="#000" stroke-opacity="${coul2 === HEX.blanc || coul2 === HEX.jaune ? ".55" : ".28"}" stroke-width="3.8" stroke-linecap="round"/><path d="M${x1} ${y1} C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${x2} ${y2}" fill="none" stroke="${coul2}" stroke-width="2.5" stroke-linecap="round"/>`;
    // modules enfichés : barrette de broches sur la rangée a, nom au-dessus de la plaque
    ES.modules.forEach((m) => { const n = num.mod[m.ref], x1 = bx + X(m.c0) - 5, x2 = bx + X(m.c0 + m.pins.length - 1) + 5, ya = by + YR.a;
      let g = `<rect x="${x1}" y="${ya - 4}" width="${x2 - x1}" height="7" rx="1.5" fill="#1d3557"/>`;
      m.pins.forEach((p) => { g += `<rect x="${bx + X(p.col) - 1.6}" y="${ya - 1.6}" width="3.2" height="3.2" fill="#d4af37"/><text transform="translate(${bx + X(p.col) + 1.7},${ya - 6}) rotate(-90)" font-size="4.6" fill="#1d3557" font-weight="bold">${esc(String(p.lab).slice(0, 5))}</text>`; });
      const t = nomCourt(m.titre), cx3 = (x1 + x2) / 2, ty = by - 5;
      g += `<line x1="${cx3}" y1="${ty + 2}" x2="${cx3}" y2="${ya - 18}" stroke="#1d3557" stroke-width=".8" stroke-dasharray="2 1.5"/><text x="${cx3}" y="${ty}" font-size="6.5" text-anchor="middle" fill="#1d3557" font-weight="bold" stroke="#f6f3ec" stroke-width="2" paint-order="stroke">${esc(t.length > 22 ? t.slice(0, 21) + "…" : t)}</text>`;
      g += badge(cx3 - Math.min(48, t.length * 1.9) - 8, ty - 2, n);
      o += groupe(n, g, (E[n - 1] || {}).zones); });
    // circuits intégrés DIP-8 à cheval sur la rainure, encoche à droite
    (ES.ics || []).forEach((ic) => { const n = num.ic && num.ic[ic.ref]; if (!n) return; const x1 = bx + X(ic.c0) - 5.5, x2 = bx + X(ic.c0 + 3) + 5.5, y1 = by + YR.e - 5, y2 = by + YR.f + 5, ym = (y1 + y2) / 2;
      let g = `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" rx="2" fill="#2b2b2b" filter="url(#cabOmb)"/><path d="M${x2} ${ym - 3.6} a3.6 3.6 0 0 0 0 7.2" fill="#6c6c6c"/><circle cx="${x2 - 4.5}" cy="${y1 + 4}" r="1.3" fill="#bbb"/>`;
      ic.pins.forEach((pp) => { const px = bx + X(pp.col), py = by + (pp.row === "e" ? YR.e : YR.f); g += `<rect x="${px - 1.6}" y="${py - 1.6}" width="3.2" height="3.2" fill="#c9cdd2"/><text x="${px}" y="${pp.row === "e" ? py + 6.3 : py - 3.2}" font-size="3.8" text-anchor="middle" fill="#ddd">${pp.num}</text>`; });
      g += `<text x="${(x1 + x2) / 2 - 2}" y="${ym + 1.8}" font-size="5.2" text-anchor="middle" fill="#fff" font-weight="bold">${esc(ic.nom)}</text>`;
      g += badge(x1 - 6, ym, n);
      o += groupe(n, g, (E[n - 1] || {}).zones); });
    // rails reliés entre eux : au bout droit de la plaque
    const cLib = []; for (let c = NV - 1; c >= 0 && cLib.length < 2; c--) if (c % 6 !== 5) cLib.push(c);
    ES.fils.forEach((f, i) => {
      const n = num.fil[i]; if (!n) return; const st = E[n - 1], zs = st.zones; let g = "";
      const P = (f.xy || []).map((q) => q ? [bx + q[0], by + q[1]] : null), cc = cHex(f.net);
      if (f.type === "dupont" && f.mcu && P[0]) {
        const pn = pinXY[nm(f.mcu)] || pinXY.GND; if (!pn) return;
        const [hx, hy] = P[0], face = pn.face, py = pn.y;
        const c1 = [pn.x, face ? py + 34 : py - 24], c2 = [hx, hy - 34], bp = bez([pn.x, py], c1, c2, [hx, hy - 6], 0.8);
        g += fil(pn.x, py, hx, hy - 6, cc, c1, c2) + fiche(hx, hy, cc, true) + `<rect x="${pn.x - 3}" y="${face ? py - 1 : py - 9}" width="6" height="10" rx="1.2" fill="#1a1a1a"/>` + badge(bp[0], bp[1], n);
      } else if (f.type === "strap" && f.rails) {
        const moins = f.net === "GND", c = cLib[moins ? 0 : 1] != null ? cLib[moins ? 0 : 1] : NV - 1, xx = bx + X(c), y1 = by + YR[moins ? "hm" : "hp"], y2 = by + YR[moins ? "bm" : "bp"];
        g += `<path d="M${xx} ${y1} C ${xx + 26} ${y1 + 30}, ${xx + 26} ${y2 - 30}, ${xx} ${y2}" fill="none" stroke="${cc}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${xx}" cy="${y1}" r="1.6" fill="#888"/><circle cx="${xx}" cy="${y2}" r="1.6" fill="#888"/>` + badge(xx + 21, (y1 + y2) / 2, n);
      } else if (f.type === "strap" && P[0] && P[1]) {
        const [x1, y1] = P[0], [x2, y2] = P[1], vert = Math.abs(x1 - x2) < 1, qx = vert ? x1 - 14 : (x1 + x2) / 2, qy = vert ? (y1 + y2) / 2 : Math.max(y1, y2) + 10;
        const bp = vert ? [x1 - 7.5, (y1 + y2) / 2 + (n % 2 ? -6 : 6)] : [(x1 + x2) / 2, (Math.max(y1, y2) + qy) / 2 + 3];
        g += `<path d="M${x1} ${y1} Q ${qx} ${qy} ${x2} ${y2}" fill="none" stroke="${cc}" stroke-width="2.2" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="1.5" fill="#888"/><circle cx="${x2}" cy="${y2}" r="1.5" fill="#888"/>` + badge(bp[0], bp[1], n);
      } else if ((f.type === "fil" || f.type === "dupont") && f.item && P[0] && itemPin[i]) {
        const ip = itemPin[i], [hx, hy] = P[0], c = couleurDe(f.lab), cw = c ? HEX[c] : cc;
        const c1 = [ip.x, ip.y - 30], c2 = [hx, hy + 34], bp = bez([ip.x, ip.y], c1, c2, [hx, hy + (c ? 0 : 6)], 0.72);
        g += fil(ip.x, ip.y, hx, hy + (c ? 0 : 6), cw, c1, c2) + (c ? `<circle cx="${hx}" cy="${hy}" r="1.6" fill="#b08d57"/>` : fiche(hx, hy, cw, false)) + badge(bp[0], bp[1], n);
      } else if (f.type === "composant" && (P[0] || P[1]) && !(P[0] && P[1])) {
        const [x1, y1] = P[0] || P[1], x2 = x1 + 30, y2 = y1 + 26, x = f.res, a = x.kind === "R" ? anneaux(x.val) : null, autre = (P[0] ? f.pts[1] : f.pts[0]) || {};
        g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#9aa0a6" stroke-width="1.3"/><g transform="translate(${(x1 + x2) / 2},${(y1 + y2) / 2}) rotate(${Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI})"><rect x="-9" y="-3.6" width="18" height="7.2" rx="3" fill="#e8d1a1" stroke="#8a7a5a" stroke-width=".5"/>${a ? a.q4.map((c2, k2) => `<rect x="${-9 + 18 * (0.16 + k2 * 0.17 + (k2 === 3 ? 0.1 : 0))}" y="-3.6" width="1.6" height="7.2" fill="${HEX[c2]}"/>`).join("") : ""}</g><circle cx="${x1}" cy="${y1}" r="1.5" fill="#888"/><text x="${x2 + 2}" y="${y2 + 3}" font-size="6" font-weight="bold" fill="#c92a2a">→ ${esc(autre.t || "12 V")}</text>` + badge(x1 - 9, y1 + 9, n);
      } else if (f.type === "composant" && P[0] && P[1]) {
        const [x1, y1] = P[0], [x2, y2] = P[1], x = f.res, ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, len = Math.hypot(x2 - x1, y2 - y1), cx2 = (x1 + x2) / 2, cy2 = (y1 + y2) / 2;
        g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#9aa0a6" stroke-width="1.3"/>`;
        if (x.kind === "R") { const a = anneaux(x.val), bl = Math.min(20, len * 0.62); g += `<g transform="translate(${cx2},${cy2}) rotate(${ang})"><rect x="${-bl / 2}" y="-3.6" width="${bl}" height="7.2" rx="3" fill="#e8d1a1" stroke="#8a7a5a" stroke-width=".5"/>${a ? a.q4.map((c, k) => `<rect x="${-bl / 2 + bl * (0.16 + k * 0.17 + (k === 3 ? 0.1 : 0))}" y="-3.6" width="${bl * 0.09}" height="7.2" fill="${HEX[c]}"/>`).join("") : ""}</g>`; }
        else if (x.kind === "C") g += `<circle cx="${cx2}" cy="${cy2}" r="4.6" fill="#e8a33d" stroke="#a86b14" stroke-width=".6"/><text x="${cx2}" y="${cy2 + 1.6}" font-size="3.8" text-anchor="middle" fill="#5c3b08">${esc(capCode(x.val) || "")}</text>`;
        else g += `<g transform="translate(${cx2},${cy2}) rotate(${ang})"><rect x="-6" y="-4.5" width="12" height="9" rx="2" fill="#1c3faa"/><rect x="${x.b === "GND" ? 3 : -6}" y="-4.5" width="3" height="9" fill="#dee2e6"/></g>`;
        g += `<circle cx="${x1}" cy="${y1}" r="1.5" fill="#888"/><circle cx="${x2}" cy="${y2}" r="1.5" fill="#888"/>` + badge(cx2 + 11, cy2, n);
      } else return;
      o += groupe(n, g, zs);
    });
    return o + "</svg>";
  }

  // ---------- illustrations « avant de commencer » ----------
  function plaqueExpliqueeSVG() {
    let s = `<svg viewBox="0 0 300 150" width="300" class="cab-mini" style="max-width:100%;font-family:sans-serif" aria-label="Comment marche une plaque d'essai">`;
    s += `<rect x="2" y="2" width="296" height="146" rx="8" fill="#fbfbf8" stroke="#cfcfc6"/>`;
    const X = (c) => 30 + c * 14, rails = { hp: 14, hm: 26, bp: 124, bm: 136 }, rows = { a: 44, b: 52, c: 60, d: 68, e: 76, f: 92, g: 100, h: 108, i: 116 };
    s += `<rect x="24" y="${rails.hp - 5}" width="${X(13) - 18}" height="10" rx="4" fill="#2f9e44" opacity=".18" stroke="#2f9e44" stroke-dasharray="3 2"/>`;
    [["hp", "#e03131"], ["hm", "#1c7ed6"], ["bp", "#e03131"], ["bm", "#1c7ed6"]].forEach(([r, c]) => { for (let k = 0; k < 14; k++) s += `<rect x="${X(k) - 2}" y="${rails[r] - 2}" width="4" height="4" fill="#55534d"/>`; s += `<text x="12" y="${rails[r] + 3}" font-size="10" font-weight="bold" fill="${c}">${r.endsWith("p") ? "+" : "−"}</text>`; });
    s += `<rect x="${X(4) - 6}" y="${rows.f - 6}" width="12" height="${rows.i - rows.f + 20}" rx="4" fill="#2f9e44" opacity=".2" stroke="#2f9e44" stroke-dasharray="3 2"/>`;
    s += `<rect x="24" y="82" width="${X(13) - 18}" height="5" fill="#e6e4da"/>`;
    "abcdefghi".split("").forEach((l) => { for (let k = 0; k < 14; k++) s += `<rect x="${X(k) - 2}" y="${rows[l] - 2}" width="4" height="4" fill="#55534d"/>`; });
    s += `<text x="${X(13) + 10}" y="${rails.hp + 3}" font-size="8" fill="#2b8a3e">toute la ligne</text><text x="${X(13) + 10}" y="${rails.hp + 12}" font-size="8" fill="#2b8a3e">est reliée</text>`;
    s += `<text x="${X(5) + 4}" y="${rows.g}" font-size="8" fill="#2b8a3e">← ces 5 trous</text><text x="${X(5) + 4}" y="${rows.g + 9}" font-size="8" fill="#2b8a3e">sont reliés</text>`;
    s += `<text x="${X(9)}" y="80" font-size="7" fill="#868e96">rainure</text>`;
    return s + "</svg>";
  }
  function dupontSVG() {
    return `<svg viewBox="0 0 300 58" width="300" class="cab-mini" style="max-width:100%;font-family:sans-serif" aria-label="Fil Dupont mâle-femelle">
      <rect x="8" y="22" width="16" height="12" rx="2" fill="#1a1a1a"/><rect x="0" y="26.5" width="9" height="3" fill="#c9a227"/>
      <path d="M24 28 C 90 8, 190 48, 262 28" fill="none" stroke="#f5c400" stroke-width="4"/>
      <rect x="262" y="21" width="22" height="14" rx="2" fill="#1a1a1a"/><rect x="280" y="25.5" width="4" height="5" fill="#000"/>
      <text x="2" y="50" font-size="9" fill="#333">bout mâle (pointe) → dans la plaque</text>
      <text x="298" y="14" font-size="9" fill="#333" text-anchor="end">bout femelle (trou) → sur une broche</text></svg>`;
  }

  // ---------- section HTML ----------
  function hash(str) { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function html(GD, st, opt) {
    opt = opt || {};
    if (!GD || !GD.ok) return "";
    st = st || {}; const mode = st.mode === "volant" ? "volant" : "plaque", ok = st.ok || {}, okP = new Set(ok.plaque || []), okV = new Set(ok.volant || []);
    const mat = opt.mat || {}, A = GD.avant;
    const li = (o, coche, m) => `<li data-n="${o.n}" class="${coche ? "fait" : ""}"><label class="cab-ck noprint"><input type="checkbox" data-cabok="${m}:${o.n}" ${coche ? "checked" : ""}><span>fait</span></label><div class="cab-t"><b class="cab-ti"><span class="cab-no">${o.n}. </span>${o.titre}</b><div>${o.html}</div>${o.pq ? `<div class="cab-pq">${o.pqHtml ? "" : "Pourquoi : "}${o.pq}</div>` : ""}${o.att ? `<div class="cab-att">⚠ ${esc(o.att)}</div>` : ""}</div></li>`;
    const matL = [["plaque", "Plaque d'essai sans soudure 830 points (avec rails + et −)"], ["dupontMF", `Fils Dupont mâle-femelle (il en faut ${A.nDupont} ; lot de 40)`], ["straps", `Straps ou fils Dupont mâle-mâle (il en faut ${Math.max(A.nStrap, 1)} ; lot de 65 straps)`], ["usb", "Câble USB de DONNÉES (pas un câble de charge seule)"]];
    const nP = GD.etapes.length, nV = GD.volant.length, fP = GD.etapes.filter((o) => okP.has(o.n)).length, fV = GD.volant.filter((o) => okV.has(o.n)).length;
    return `<div class="panel cab" id="cabPas" data-cabh="${esc(opt.h || "")}">
      <h3 style="margin-top:0">🔌 Câblage pas à pas <span class="muted" style="font-weight:normal;font-size:14px">une connexion à la fois</span> <span class="cab-prog" id="cabProg">${mode === "plaque" ? fP + " / " + nP : fV + " / " + nV} ✔</span></h3>
      <p class="muted" style="margin:0 0 6px">Pour câbler et essayer le montage sur la table, sans soudure, avant de l'installer pour de bon : chaque étape = un seul fil (ou un composant) à poser. Coche « fait » au fur et à mesure, l'appli garde ta progression. Sur le dessin, le fil de l'étape en cours est en couleur et les trous où il arrive sont entourés en vert.</p>
      <div class="btns noprint cab-modes"><button class="btn ${mode === "plaque" ? "" : "sec"}" data-cabmode="plaque">Sur plaque d'essai (conseillé)</button><button class="btn ${mode === "volant" ? "" : "sec"}" data-cabmode="volant">Sans plaque : relier directement</button></div>
      <details class="cab-avant"${fP + fV || opt.deja ? "" : " open"}><summary><b>Avant de commencer</b> (à lire une fois${opt.deja && !(fP + fV) ? " : déjà vu sur un autre montage, à rouvrir au besoin" : ""})</summary>
        <p style="margin:6px 0 2px"><b>Matériel de câblage</b> (il resservira pour tous tes montages) :</p>
        <ul class="cab-mat">${matL.map(([k, t]) => `<li><label><input type="checkbox" data-cabmat="${k}" ${mat[k] ? "checked" : ""}> ${esc(t)}${mat[k] ? ' <span class="muted">(déjà à toi ✔)</span>' : ""}</label></li>`).join("")}</ul>
        ${A.res.length ? `<p class="muted" style="margin:2px 0 8px">Et les petits composants de la liste de courses : ${esc(A.res.join(", "))}.</p>` : ""}
        <div class="cab-2col"><div><p style="margin:6px 0 2px"><b>Comment marche une plaque d'essai</b></p>${plaqueExpliqueeSVG()}<ul style="margin:4px 0"><li>Les <b>rails</b> + (ligne rouge) et − (ligne bleue) : toute la ligne est reliée. On y met l'alimentation et la masse (GND).</li><li>Au milieu, chaque <b>colonne de 5 trous</b> (a à e, ou f à j) est reliée à l'intérieur. Deux fils plantés dans la même colonne de 5 sont donc reliés entre eux, sans rien d'autre.</li><li>La rainure du milieu sépare le haut et le bas : a-e et f-j ne sont pas reliés.</li></ul></div>
        <div><p style="margin:6px 0 2px"><b>Les fils Dupont</b></p>${dupontSVG()}<ul style="margin:4px 0"><li><b>Mâle-femelle</b> : de la carte vers la plaque. <b>Mâle-mâle</b> (ou strap) : d'un trou de la plaque à un autre.</li><li>La couleur n'a aucun effet électrique : c'est pour s'y retrouver (noir = GND, rouge = +).</li></ul></div></div>
        <ul><li><b>Carte débranchée de l'USB</b> pendant tout le câblage.</li><li>Enfonce chaque pointe franchement : le fil doit tenir tout seul.</li><li>Le dessin montre la carte ${esc(A.mcu)}${A.m === "esp32" ? " de 38 broches. Ta carte peut en avoir 30, dans un autre ordre : fie-toi aux NOMS imprimés à côté des broches, jamais à leur position" : A.m === "nano" ? " : fie-toi aux noms imprimés à côté des broches" : " : la position de ses broches dépend du modèle, fie-toi aux noms imprimés sur la carte"}.</li></ul>
      </details>
      <div class="cab-pl"${mode === "plaque" ? "" : " hidden"}>
        <div class="cab-guide noprint" id="cabGuide"><div class="cab-dess"><div class="cab-zoom"><button class="btn sec" data-cabzoom="-1" aria-label="Réduire le dessin">−</button><button class="btn sec" data-cabzoom="1" aria-label="Agrandir le dessin">+</button></div><div class="cab-scroll" id="cabScroll">${GD.svg}</div></div>
        <div class="cab-cour" id="cabCour"></div></div>
        <p class="muted noprint" style="margin:8px 0 2px;font-size:13px">Toutes les étapes : coche celles qui sont faites ; touche un titre pour l'afficher en grand avec le dessin.</p>
        <ol class="cab-liste" data-mode="plaque">${GD.etapes.map((o) => li(o, okP.has(o.n), "plaque")).join("")}</ol>
      </div>
      <div class="cab-vo"${mode === "volant" ? "" : " hidden"}>
        ${GD.ES.ics && GD.ES.ics.length ? `<div class="cab-att">⚠ Ce montage a des circuits intégrés (${esc(GD.ES.ics.map((i) => i.nom).join(", "))}) : ils se montent sur une plaque d'essai ou une plaque à pastilles soudée, pas en volant. La liste ci-dessous sert à vérifier les liaisons.</div>` : ""}
        <p class="muted">Sans plaque d'essai, chaque liaison réunit plusieurs points d'un coup : avec des dominos Wago 221 (le plus simple, sans outil), des fils Dupont femelle-femelle (de broche à broche) ou des épissures soudées. Une plaque d'essai reste plus simple pour un premier essai.</p>
        <ol class="cab-liste" data-mode="volant">${GD.volant.map((o) => li(o, okV.has(o.n), "volant")).join("")}</ol>
      </div>
      <div class="cab-fin"><p style="margin:8px 0 2px"><b>Avant de brancher l'USB</b></p><ul>${GD.verif.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <p class="noprint" style="margin:6px 0 0">Tout est bon ? <a href="#" data-vprog>→ Programmer la carte pas à pas</a></p></div>
    </div>`;
  }
  // interactions : cocher, étape en cours (mode guidé), zoom du dessin, changement de mode ; save(st) enregistre l'état
  function bind(root, st, save, onMat) {
    const box = root.querySelector("#cabPas"); if (!box) return;
    st = st || {}; st.ok = st.ok || {}; st.ok.plaque = st.ok.plaque || []; st.ok.volant = st.ok.volant || []; st.mode = st.mode === "volant" ? "volant" : "plaque";
    const svg = box.querySelector(".cab-svg"), cour = box.querySelector("#cabCour"), prog = box.querySelector("#cabProg");
    const L = () => [...box.querySelectorAll(`.cab-liste[data-mode="${st.mode}"] > li`)];
    const okSet = () => new Set(st.ok[st.mode]);
    let z = Number(st.zoom) || 1.6;
    const appliqueZoom = () => { if (svg) { const w = Number(svg.getAttribute("data-w")) || 400; svg.style.width = Math.round(w * z) + "px"; svg.style.maxWidth = "none"; } };
    const premierNonFait = () => { const s2 = okSet(), l = L().find((x) => !s2.has(Number(x.dataset.n))); return l ? Number(l.dataset.n) : null; };
    const majProg = () => { const n = L().length, f = L().filter((x) => okSet().has(Number(x.dataset.n))).length; if (prog) prog.textContent = f + " / " + n + " ✔"; };
    const montre = (n, defiler) => {
      if (st.mode !== "plaque" || !svg) return;
      const s2 = okSet(); st.cur = n;
      svg.classList.toggle("foc", n != null);
      svg.querySelectorAll(".cab-f").forEach((g) => { const k = Number(g.dataset.n); g.classList.toggle("cur", k === n); g.classList.toggle("fait", s2.has(k)); });
      const g = n != null && svg.querySelector(`.cab-f[data-n="${n}"]`); if (g) g.parentNode.appendChild(g);
      L().forEach((x) => x.classList.toggle("cur", Number(x.dataset.n) === n));
      if (cour) { const li2 = n != null && box.querySelector(`.cab-liste[data-mode="plaque"] > li[data-n="${n}"] .cab-t`), tot = L().length;
        cour.innerHTML = n == null ? `<p><b>Toutes les étapes sont faites ✔</b> Passe aux vérifications ci-dessous, puis à la programmation.</p><div class="btns"><button class="btn sec" data-cabgo="1">Revoir depuis l'étape 1</button></div>` :
          `<div class="cab-num">Étape ${n} sur ${tot}</div>${li2 ? li2.innerHTML : ""}<div class="btns"><button class="btn sec" data-cabgo="${n - 1}" ${n <= 1 ? "disabled" : ""}>← Précédente</button><button class="btn" data-cabfait="${n}">✔ Fait, étape suivante →</button></div>`;
        cour.querySelectorAll("[data-cabgo]").forEach((b) => b.onclick = () => montre(Math.max(1, Number(b.dataset.cabgo)), true));
        const bf = cour.querySelector("[data-cabfait]"); if (bf) bf.onclick = () => { coche(n, true, true); const gd = box.querySelector("#cabGuide"), hd = document.querySelector("header"), dh = hd ? hd.getBoundingClientRect().height : 0; if (gd && gd.getBoundingClientRect().top < dh) window.scrollTo({ top: gd.getBoundingClientRect().top + window.scrollY - dh - 8, behavior: "smooth" }); };
      }
      if (defiler) { const gd = box.querySelector("#cabGuide"), hd = document.querySelector("header"), dh = hd ? hd.getBoundingClientRect().height : 0; if (gd) window.scrollTo({ top: gd.getBoundingClientRect().top + window.scrollY - dh - 8, behavior: "smooth" }); }
      // fait défiler le dessin jusqu'au fil en cours
      const sc = box.querySelector("#cabScroll"); if (g && sc && g.getBBox) { try { const bb = g.getBBox(), vb = svg.viewBox.baseVal, k = svg.clientWidth / vb.width; sc.scrollLeft = Math.max(0, (bb.x + bb.width / 2) * k - sc.clientWidth / 2); sc.scrollTop = Math.max(0, (bb.y + bb.height / 2) * k - sc.clientHeight / 2); } catch (e) { /* dessin pas encore affiché */ } }
    };
    const coche = (n, v, suivante) => {
      const s2 = okSet(); if (v) s2.add(n); else s2.delete(n); st.ok[st.mode] = [...s2].sort((a, b) => a - b);
      const cb = box.querySelector(`[data-cabok="${st.mode}:${n}"]`); if (cb) cb.checked = v;
      const li2 = box.querySelector(`.cab-liste[data-mode="${st.mode}"] > li[data-n="${n}"]`); if (li2) li2.classList.toggle("fait", v);
      majProg(); save(st);
      if (st.mode === "plaque") montre(suivante || (v && st.cur === n) ? premierNonFait() : st.cur, false);
    };
    box.querySelectorAll("[data-cabok]").forEach((cb) => cb.onchange = () => { const [m, n] = cb.dataset.cabok.split(":"); if (m !== st.mode) return; coche(Number(n), cb.checked); });
    box.querySelectorAll(".cab-liste > li .cab-t").forEach((t) => t.onclick = (ev) => { if (ev.target.closest("a,button,input")) return; const li2 = t.parentNode; if (st.mode === "plaque") montre(Number(li2.dataset.n), true); });
    box.querySelectorAll("[data-cabmode]").forEach((b) => b.onclick = () => { st.mode = b.dataset.cabmode; save(st);
      box.querySelector(".cab-pl").hidden = st.mode !== "plaque"; box.querySelector(".cab-vo").hidden = st.mode !== "volant";
      box.querySelectorAll("[data-cabmode]").forEach((x) => x.classList.toggle("sec", x.dataset.cabmode !== st.mode)); majProg(); if (st.mode === "plaque") montre(st.cur != null && !okSet().has(st.cur) ? st.cur : premierNonFait(), false); });
    box.querySelectorAll("[data-cabzoom]").forEach((b) => b.onclick = () => { z = Math.min(3.2, Math.max(0.8, z + Number(b.dataset.cabzoom) * 0.4)); st.zoom = z; save(st); appliqueZoom(); });
    box.querySelectorAll("[data-cabmat]").forEach((cb) => cb.onchange = () => { if (onMat) onMat(cb.dataset.cabmat, cb.checked); });
    appliqueZoom(); majProg();
    if (st.mode === "plaque") montre(st.cur != null && L().some((x) => Number(x.dataset.n) === st.cur) && !okSet().has(st.cur) ? st.cur : premierNonFait(), false);
  }
  function cle(GD) { return GD && GD.ok ? hash(GD.etapes.map((o) => o.titre + o.html).join("|") + "#" + GD.volant.map((o) => o.html).join("|")) : ""; }
  G.CABLAGE = { guide, html, bind, cle, anneaux, ohms, codeCouleurHTML, resSVG };
})(typeof window !== "undefined" ? window : globalThis);
