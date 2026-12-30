/* Courbes des appareils connectés (9.49). Chaque message d'un montage connecté, lu sur ntfy.sh par « Mes appareils »,
   contient ses mesures en clair (« Intérieur 21.3 °C · 48 % », « Pression 1015 hPa »…) : elles sont relevées (nombre +
   unité), gardées SUR CET APPAREIL (60 jours et 2 000 relevés au plus par montage ; jamais synchronisées, sauvegardées ni
   partagées) et dessinées : une courbe par grandeur (°C, %, hPa…), une couleur par mesure, la valeur au bout, une croix et
   une bulle au survol ou au clavier, un tableau des valeurs et un export CSV. Les programmes des montages ne changent pas.
   Dessin : palette de référence (4 premières couleurs, validées sur fond blanc), traits de 2 px, quadrillage en filet. */
(function (G) {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // unités reconnues après un nombre (les plus longues d'abord) ; « h », « min » et « s » n'en sont pas : ce sont des durées de réglage
  const UNITES = ["bulles/min", "µg/m³", "tr/min", "L/min", "l/min", "mm/h", "km/h", "kWh", "hPa", "ppm", "bar", "m³", "°C", "VA", "kW", "Wh", "mV", "mA", "kg", "mm", "cm", "lux", "dB", "%", "€", "W", "V", "A", "L", "g"];
  const MESURE = { "°C": "Température", "%": "Pourcentage", hPa: "Pression", bar: "Pression", kWh: "Énergie", Wh: "Énergie", kW: "Puissance", W: "Puissance", VA: "Puissance apparente", V: "Tension", mV: "Tension", A: "Courant", mA: "Courant", L: "Volume", "m³": "Volume", "L/min": "Débit", "l/min": "Débit", mm: "Hauteur", cm: "Hauteur", "mm/h": "Pluie", "km/h": "Vitesse", g: "Masse", kg: "Masse", ppm: "Concentration", "µg/m³": "Poussières", "tr/min": "Vitesse de rotation", lux: "Lumière", dB: "Bruit", "€": "Coût", "bulles/min": "Fermentation", pH: "pH" };
  const COULEURS = ["#257de0", "#f47230", "#00b894", "#f2a600"];   // ordre fixe : une mesure garde sa couleur, quelle que soit la période
  const ENCRE = "#191919", ENCRE2 = "#666666", GRILLE = "#e7e7e7", AXE = "#c2c2c2";
  const JOUR = 86400, GARDE = 60 * JOUR, MAXPTS = 2000, TROU = 3.5 * 3600, MAXSERIES = 4;
  const PERIODES = [["12h", "12 h", 12 * 3600], ["7j", "7 jours", 7 * JOUR], ["30j", "30 jours", 30 * JOUR], ["tout", "Tout", Infinity]];
  const NB = "-?\\d+(?:[.,]\\d+)?";
  const RE = new RegExp(`(^|[^\\w.,-])pH\\s*:?\\s*(${NB})|(${NB})\\s?(${UNITES.map((u) => u.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")).join("|")})(?![A-Za-zµ²³/])`, "g");

  // ---------- les mesures d'un message ----------
  // texte affiché par « Mes appareils » (HTML simple du programme) → texte, une ligne par <br> ; le paragraphe « Réglages : » de la page web n'est pas une mesure
  function texte(html) {
    return String(html == null ? "" : html)
      .replace(/<p[^>]*>\s*R[ée]glages\s*:[\s\S]*?(?:<\/p>|$)/gi, "\n")
      .replace(/<br\s*\/?>|<\/(?:p|div|li|tr|h\d)>/gi, "\n").replace(/<[^>]*>/g, "")
      .replace(/&nbsp;|&#160;/gi, " ").replace(/&deg;/gi, "°").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&amp;/gi, "&");
  }
  const VIDE = /^(et|à|a|de|du|des|le|la|les|en|sur|pour|avec|puis|soit)$/i, SEUIL = /\b(au-dessus|au-dessous|en dessous|seuil|limite)\b/i;
  function propre(s) {
    let t = String(s || "").replace(/\s+/g, " ").replace(/^[\s:=+(),·•–—/≈~&-]+|[\s:=+(),·•–—/≈~&-]+$/g, "").trim();
    if (t.length > 32) t = t.split(" ").slice(-4).join(" ");
    return VIDE.test(t) ? "" : t;
  }
  // [{ cle, mesure, label, unite, v }] : « Intérieur 21.3 °C · 48 % » → Température « Intérieur » 21,3 °C et Humidité « Intérieur » 48 %
  function valeurs(html) {
    const out = [], vus = {};
    texte(html).split("\n").forEach((ligne) => {
      if (/^\s*R[ée]glages\s*:/i.test(ligne)) return;
      let labAvant = "", uniteAvant = "";
      ligne.split(/[·;|•]/).forEach((seg) => {
        RE.lastIndex = 0; let m, fin = 0;
        while ((m = RE.exec(seg))) {
          const ph = m[2] != null, u = ph ? "pH" : m[4], debut = ph ? m.index + m[1].length : m.index, v = Number(String(ph ? m[2] : m[3]).replace(",", "."));
          let lab = propre(seg.slice(fin, debut)); fin = RE.lastIndex;
          if (!lab) { const apres = /^\s*\(([^()]{1,30})\)/.exec(seg.slice(fin)); if (apres) { lab = propre(apres[1]); fin += apres[0].length; RE.lastIndex = fin; } }   // « 80 g (gamelle 2) »
          if (!isFinite(v) || SEUIL.test(lab)) continue;   // « au-dessus de 50 km/h » : un réglage, pas une mesure
          let mes = MESURE[u] || u;
          // un « % » sans nom parle de ce qui précède (humidité de la même sonde, remplissage de la cuve, charge de la batterie) ;
          // les autres valeurs sans nom gardent le nom de leur grandeur (« 8.2 A » après « Tension 231 V » : du courant, pas une tension)
          if (!lab && u === "%") { if (uniteAvant === "°C") mes = "Humidité"; lab = labAvant; }
          labAvant = lab; uniteAvant = u;
          if (lab && mes.toLowerCase().startsWith(lab.toLowerCase())) lab = "";   // « Pression 1015 hPa », « Puissance 2100 VA » : le nom est celui de la grandeur
          let cle = `${mes}|${lab}|${u}`, n = 2, l2 = lab;
          while (vus[cle]) { l2 = `${lab || mes} (${n++})`; cle = `${mes}|${l2}|${u}`; }
          vus[cle] = 1; out.push({ cle, mesure: mes, label: l2, unite: u, v });
        }
      });
    });
    return out;
  }

  // ---------- l'historique d'un montage : s = mesures (dans l'ordre où elles sont apparues), p = relevés [t, [valeurs dans l'ordre de s]] ----------
  function range(h, maintenant) {
    const lim = (maintenant || Date.now() / 1000) - GARDE;
    h.p = h.p.filter((q) => q[0] >= lim);
    if (h.p.length > MAXPTS) h.p = h.p.slice(-MAXPTS);
  }
  // messages ntfy ({ time, message }) d'un sujet → relevés ajoutés à H[sujet] ; renvoie le nombre de relevés nouveaux
  function ajoute(H, sujet, messages, maintenant) {
    if (!H || !sujet) return 0;
    const h = H[sujet] && Array.isArray(H[sujet].p) && Array.isArray(H[sujet].s) ? H[sujet] : (H[sujet] = { s: [], p: [] });
    const idx = (x) => { let i = h.s.findIndex((y) => y.c === x.cle); if (i < 0) { h.s.push({ c: x.cle, m: x.mesure, l: x.label, u: x.unite }); i = h.s.length - 1; } return i; };
    const deja = new Set(h.p.map((q) => q[0])); let n = 0;
    (messages || []).forEach((j) => {
      const t = Math.round(Number(j && j.time)); if (!(t > 0) || deja.has(t)) return;
      let d; try { d = JSON.parse(j.message); } catch (e) { return; }
      if (!d || typeof d.e !== "string") return;
      const V = valeurs(d.e); if (!V.length) return;
      const ligne = []; V.forEach((x) => { ligne[idx(x)] = Math.round(x.v * 1000) / 1000; });
      h.p.push([t, Array.from(ligne, (y) => (y == null ? null : y))]); deja.add(t); n++;
    });
    if (n) h.p.sort((a, b) => a[0] - b[0]);
    range(h, maintenant);
    if (!h.p.length) delete H[sujet];
    return n;
  }
  // grandeurs à dessiner sur la période : une courbe par grandeur (mesure + unité), 4 mesures au plus par courbe
  function groupes(h, debut, fin) {
    const L = [];
    (h && h.s || []).forEach((s, i) => { let g = L.find((x) => x.m === s.m && x.u === s.u); if (!g) L.push(g = { m: s.m, u: s.u, series: [] }); g.series.push({ i, label: s.l, c: s.c }); });
    return L.map((g) => {
      g.series.forEach((se, k) => { se.couleur = COULEURS[k] || null; se.pts = h.p.filter((q) => q[0] >= debut && q[0] <= fin && q[1][se.i] != null).map((q) => [q[0], q[1][se.i]]); });
      g.vues = g.series.filter((se) => se.couleur && se.pts.length); g.cachees = g.series.filter((se) => !se.couleur && se.pts.length).length;
      g.titre = g.m === "pH" ? "pH" : `${g.m} (${g.u})`;
      g.dec = Math.min(2, Math.max(0, ...g.vues.map((se) => Math.max(0, ...se.pts.map((p) => (String(p[1]).split(".")[1] || "").length)))));
      return g;
    }).filter((g) => g.vues.length);
  }
  const unite = (g) => (g.u === "pH" ? "" : g.u === "%" ? " %" : "\u00a0" + g.u);
  const fmt = (v, d) => Number(v).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const majus = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const nomSerie = (g, se) => majus(se.label || g.m);
  const quand = (t, court) => new Date(t * 1000).toLocaleString("fr-FR", court ? { weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit" } : { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

  // ---------- dessin ----------
  // graduations « rondes » (pas de 1, 2, 2,5 ou 5 × 10ⁿ) ; une valeur constante reçoit une petite marge
  // (des valeurs entières, comme 48 % ou 1015 hPa, gardent des graduations entières)
  function graduations(min, max, entier) {
    if (!(max > min)) { const d = Math.abs(min) >= 10 || entier ? 1 : 0.5; min -= d; max += d; }
    const brut = (max - min) / 4, p = Math.pow(10, Math.floor(Math.log10(brut))), q = brut / p;
    let k = q <= 1 ? 1 : q <= 2 ? 2 : q <= 2.5 && !entier ? 2.5 : q <= 5 ? 5 : 10, pas = k * p;
    if (entier && pas < 1) { pas = 1; k = 1; }
    const a = Math.floor(min / pas + 1e-9) * pas, b = Math.ceil(max / pas - 1e-9) * pas, L = [];
    for (let v = a; v <= b + pas / 2; v += pas) L.push(Number(v.toFixed(10)));
    return { a, b: b > a ? b : a + pas, pas, L, dec: Math.max(0, -Math.floor(Math.log10(pas) + 1e-9)) + (k === 2.5 ? 1 : 0) };
  }
  // repères du temps (heure locale) : toutes les 2 à 6 h, chaque jour, ou chaque semaine selon la période
  function reperes(debut, fin) {
    const dur = fin - debut, L = [], t = new Date(debut * 1000), s = () => t.getTime() / 1000;
    if (dur <= 1.5 * JOUR) {
      const pas = dur <= 13 * 3600 ? 2 : dur <= 26 * 3600 ? 4 : 6;
      t.setMinutes(0, 0, 0); t.setHours(Math.ceil(t.getHours() / pas) * pas);
      for (; s() <= fin; t.setHours(t.getHours() + pas)) if (s() >= debut) L.push([s(), t.getHours() + " h"]);
    } else {
      const pas = dur <= 9 * JOUR ? 1 : dur <= 35 * JOUR ? 7 : 14;
      t.setHours(24, 0, 0, 0);
      for (; s() <= fin; t.setDate(t.getDate() + pas)) L.push([s(), pas === 1 ? t.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric" }) : t.toLocaleDateString("fr-FR", { day: "numeric", month: "numeric" })]);
    }
    return L;
  }
  const largeur = (txt, px) => (px || 6.6) * String(txt).length;
  // une courbe : quadrillage en filet, une ligne de 2 px par mesure (coupée quand l'appareil s'est tu plus de 3 h 30),
  // la valeur au bout (si les bouts ne se chevauchent pas), croix + bulle au survol, au doigt et au clavier
  function dessine(box, g, debut, fin) {
    const W = Math.max(260, Math.floor(box.clientWidth || 320)), HP = 120, HAUT = 10, BAS = 24, H = HAUT + HP + BAS;
    const tous = [].concat(...g.vues.map((se) => se.pts.map((p) => p[1]))), gr = graduations(Math.min(...tous), Math.max(...tous), g.dec === 0);
    const libY = (v) => fmt(v, gr.dec), gauche = Math.max(28, 10 + Math.max(...gr.L.map((v) => largeur(libY(v), 6.4))));
    const Y = (v) => HAUT + HP - (v - gr.a) / (gr.b - gr.a) * HP;
    const bouts = g.vues.map((se) => { const p = se.pts[se.pts.length - 1]; return { se, t: p[0], v: p[1], txt: fmt(p[1], g.dec) + unite(g) }; });
    const tri = bouts.slice().sort((a, b) => Y(a.v) - Y(b.v)), libres = tri.every((b, k) => !k || Y(b.v) - Y(tri[k - 1].v) >= 14);
    const droite = libres ? 16 + Math.max(...bouts.map((b) => largeur(b.txt))) : 12;
    const X = (t) => gauche + (t - debut) / Math.max(1, fin - debut) * (W - gauche - droite);
    let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="display:block;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;touch-action:pan-y">`;
    gr.L.forEach((v) => { const y = Y(v).toFixed(1); s += `<line x1="${gauche}" x2="${W - droite}" y1="${y}" y2="${y}" stroke="${v === gr.a ? AXE : GRILLE}" stroke-width="1"/><text x="${gauche - 6}" y="${(+y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="${ENCRE2}" style="font-variant-numeric:tabular-nums">${esc(libY(v))}</text>`; });
    let apres = -1e9;
    reperes(debut, fin).forEach(([t, txt]) => { const x = X(t), w = largeur(txt, 6.2); if (x - w / 2 < gauche - 6 || x + w / 2 > W - 2 || x - w / 2 < apres + 8) return; apres = x + w / 2;
      s += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${HAUT + HP}" y2="${HAUT + HP + 4}" stroke="${AXE}" stroke-width="1"/><text x="${x.toFixed(1)}" y="${HAUT + HP + 17}" text-anchor="middle" font-size="11" fill="${ENCRE2}">${esc(txt)}</text>`; });
    g.vues.forEach((se) => {
      const segs = []; let cur = [], prev = null;
      se.pts.forEach((p) => { if (prev != null && p[0] - prev > TROU) { segs.push(cur); cur = []; } cur.push(p); prev = p[0]; }); segs.push(cur);
      let d = "";
      segs.forEach((sg) => { if (sg.length === 1) s += `<circle cx="${X(sg[0][0]).toFixed(1)}" cy="${Y(sg[0][1]).toFixed(1)}" r="2.5" fill="${se.couleur}"/>`; else d += sg.map((p, k) => (k ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join(" ") + " "; });
      if (d) s += `<path class="cb-l" d="${d.trim()}" fill="none" stroke="${se.couleur}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    });
    bouts.forEach((b) => { const x = X(b.t), y = Y(b.v); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${b.se.couleur}" stroke="#fff" stroke-width="2"/>`;
      if (libres) s += `<text class="cb-v" x="${(x + 8).toFixed(1)}" y="${(y + 4).toFixed(1)}" font-size="12" fill="${ENCRE}">${esc(b.txt)}</text>`; });
    s += `<line class="cb-x" x1="0" x2="0" y1="${HAUT}" y2="${HAUT + HP}" stroke="${ENCRE2}" stroke-width="1" visibility="hidden"/>` + g.vues.map((se) => `<circle class="cb-pt" r="4.5" fill="${se.couleur}" stroke="#fff" stroke-width="2" visibility="hidden"/>`).join("") + "</svg>";
    box.innerHTML = s + `<div class="cb-bulle" aria-live="polite" hidden></div>`;
    // survol : la croix trouve le relevé le plus proche ; la bulle donne toutes les mesures à cet instant
    const svg = box.querySelector("svg"), croix = svg.querySelector(".cb-x"), pts = [...svg.querySelectorAll(".cb-pt")], bulle = box.querySelector(".cb-bulle");
    const T = [...new Set([].concat(...g.vues.map((se) => se.pts.map((p) => p[0]))))].sort((a, b) => a - b);
    let k0 = -1;
    const cache = () => { k0 = -1; croix.setAttribute("visibility", "hidden"); pts.forEach((c) => c.setAttribute("visibility", "hidden")); bulle.hidden = true; };
    const montre = (k) => {
      if (k < 0 || k >= T.length) return cache();
      k0 = k; const t = T[k], x = X(t);
      croix.setAttribute("x1", x.toFixed(1)); croix.setAttribute("x2", x.toFixed(1)); croix.setAttribute("visibility", "visible");
      bulle.textContent = ""; const tt = document.createElement("div"); tt.className = "cb-bt"; tt.textContent = quand(t, true); bulle.appendChild(tt);
      g.vues.forEach((se, j) => {
        const p = se.pts.find((q) => q[0] === t), r = document.createElement("div"), cle = document.createElement("span"), b = document.createElement("b");
        r.className = "cb-br"; cle.className = "cb-lk"; cle.style.background = se.couleur; b.textContent = p ? fmt(p[1], g.dec) + unite(g) : "—"; r.append(cle, b);
        if (g.vues.length > 1 || se.label) { const n = document.createElement("span"); n.className = "cb-bn"; n.textContent = " " + nomSerie(g, se); r.append(n); }
        bulle.appendChild(r);
        if (p) { pts[j].setAttribute("cx", x.toFixed(1)); pts[j].setAttribute("cy", Y(p[1]).toFixed(1)); pts[j].setAttribute("visibility", "visible"); } else pts[j].setAttribute("visibility", "hidden");
      });
      bulle.hidden = false; const bw = bulle.offsetWidth || 120; let gx = x + 12; if (gx + bw > W - 2) gx = Math.max(2, x - bw - 12); bulle.style.left = gx + "px"; bulle.style.top = "2px";
    };
    const proche = (px) => { let lo = 0, hi = T.length - 1; while (hi - lo > 1) { const mi = (lo + hi) >> 1; if (X(T[mi]) < px) lo = mi; else hi = mi; } return Math.abs(X(T[lo]) - px) <= Math.abs(X(T[hi]) - px) ? lo : hi; };
    const surPointeur = (e) => { const r = svg.getBoundingClientRect(); montre(proche((e.clientX - r.left) * (W / (r.width || W)))); };
    svg.addEventListener("pointermove", surPointeur); svg.addEventListener("pointerdown", surPointeur); svg.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") cache(); });
    box.onfocus = () => montre(T.length - 1); box.onblur = cache;
    box.onkeydown = (e) => { const k = { ArrowLeft: k0 - 1, ArrowRight: k0 + 1, Home: 0, End: T.length - 1 }[e.key]; if (k == null) { if (e.key === "Escape") cache(); return; } e.preventDefault(); montre(Math.max(0, Math.min(T.length - 1, k))); };
    box.dataset.n = String(T.length);
  }

  // ---------- le panneau « 📈 Courbes » d'un appareil ----------
  const zones = new Set();
  const sur = (s) => (/^[=+\-@\t\r]/.test(s) ? "'" + s : s);   // une cellule CSV qui commencerait par = + - @ n'est jamais lue comme une formule
  // CSV (point-virgule, virgule décimale : s'ouvre tel quel dans Excel ou LibreOffice en français)
  function csv(h) {
    const S = (h && h.s) || [], L = [["Date", "Heure"].concat(S.map((s) => sur(`${majus(s.l || s.m)} (${s.u === "pH" ? "pH" : s.u})`)))];
    ((h && h.p) || []).forEach((q) => { const d = new Date(q[0] * 1000); L.push([d.toLocaleDateString("fr-FR"), d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })].concat(S.map((s, i) => (q[1][i] == null ? "" : String(q[1][i]).replace(".", ","))))); });
    return "\ufeff" + L.map((l) => l.map((c) => (/[;"\n\r]/.test(c) ? '"' + String(c).replace(/"/g, '""') + '"' : c)).join(";")).join("\r\n") + "\r\n";
  }
  // o : { periode, maintenant, onPeriode(p), onCsv(), onEffacer() }
  function panneau(zone, h, o) {
    if (!zone) return; o = o || {}; zones.add(zone); zone.__cb = { h, o };
    const per = PERIODES.find((p) => p[0] === o.periode) || PERIODES[0], fin = o.maintenant || Date.now() / 1000;
    const debut = per[2] === Infinity ? Math.min(fin - 3600, h && h.p.length ? h.p[0][0] : fin - 3600) : fin - per[2];
    const L = groupes(h, debut, fin), nPer = h && h.p ? h.p.filter((q) => q[0] >= debut && q[0] <= fin).length : 0;
    let html = `<div class="cb-per noprint" role="group" aria-label="Période des courbes">${PERIODES.map((p) => `<button type="button" class="chip${p[0] === per[0] ? " on" : ""}" data-cbper="${p[0]}" aria-pressed="${p[0] === per[0]}">${p[1]}</button>`).join("")}</div>`;
    if (!L.length) html += `<p class="muted" style="margin:6px 0">Pas de mesure sur cette période : les relevés arrivent à chaque message de l'appareil et restent sur ce téléphone ou cet ordinateur (60 jours).</p>`;
    L.forEach((g, k) => {
      const vals = (se) => se.pts.map((p) => p[1]), mn = (se) => Math.min(...vals(se)), mx = (se) => Math.max(...vals(se)), der = (se) => se.pts[se.pts.length - 1][1];
      const leg = g.vues.length > 1
        ? `<div class="cb-leg">${g.vues.map((se) => `<span class="cb-li"><span class="cb-lk" style="background:${se.couleur}"></span>${esc(nomSerie(g, se))} <b>${esc(fmt(der(se), g.dec) + unite(g))}</b> <span class="muted">(${esc(fmt(mn(se), g.dec))} à ${esc(fmt(mx(se), g.dec))})</span></span>`).join("")}</div>`
        : `<div class="cb-res muted">${g.vues[0].label ? esc(nomSerie(g, g.vues[0])) + " : " : ""}dernier relevé <b style="color:${ENCRE}">${esc(fmt(der(g.vues[0]), g.dec) + unite(g))}</b> · min ${esc(fmt(mn(g.vues[0]), g.dec))} · max ${esc(fmt(mx(g.vues[0]), g.dec))}</div>`;
      const dit = g.vues.map((se) => `${nomSerie(g, se)} ${fmt(der(se), g.dec)}${unite(g)}, de ${fmt(mn(se), g.dec)} à ${fmt(mx(se), g.dec)}`).join(" ; ");
      html += `<div class="cb-c"><div class="cb-ti"><b>${esc(g.titre)}</b></div>${leg}<div class="cb-g" data-cbg="${k}" tabindex="0" role="img" aria-label="${esc(g.titre + " sur " + per[1] + " : " + dit + ". Flèches gauche et droite : relevé par relevé.")}"></div>${g.cachees ? `<p class="muted" style="margin:2px 0">+ ${g.cachees} autre${g.cachees > 1 ? "s" : ""} mesure${g.cachees > 1 ? "s" : ""} de cette grandeur : dans le tableau.</p>` : ""}</div>`;
    });
    html += `${nPer ? `<details class="cb-t"><summary>Tableau des valeurs (${nPer > 48 ? "48 derniers relevés sur " + nPer : nPer + " relevé" + (nPer > 1 ? "s" : "")})</summary><div class="tw"></div></details>` : ""}
      <div class="btns noprint" style="margin:8px 0 0"><button type="button" class="btn sec" data-cb="csv" style="padding:6px 12px">Télécharger les relevés (CSV)</button><button type="button" class="btn sec" data-cb="eff" style="padding:6px 12px">Effacer l'historique</button></div>
      <p class="muted" style="margin:4px 0 0;font-size:12.5px">Gardé seulement sur cet appareil (60 jours) : jamais synchronisé, sauvegardé ni partagé. Les messages restent 12 h sur ntfy.sh : ouvre l'appli au moins deux fois par jour pour une courbe sans trou.</p>`;
    zone.innerHTML = html;
    zone.querySelectorAll("[data-cbg]").forEach((b) => dessine(b, L[Number(b.dataset.cbg)], debut, fin));
    // tableau : construit avec textContent (les noms des mesures viennent des messages des appareils)
    const tw = zone.querySelector(".cb-t .tw");
    if (tw) {
      const S = h.s.map((s, i) => ({ s, i })).filter(({ i }) => h.p.some((q) => q[0] >= debut && q[0] <= fin && q[1][i] != null));
      const t = document.createElement("table"), tr0 = document.createElement("tr");
      ["Quand"].concat(S.map(({ s }) => `${majus(s.l || s.m)} (${s.u === "pH" ? "pH" : s.u})`)).forEach((x) => { const th = document.createElement("th"); th.textContent = x; tr0.appendChild(th); });
      t.appendChild(tr0);
      h.p.filter((q) => q[0] >= debut && q[0] <= fin).slice(-48).reverse().forEach((q) => { const tr = document.createElement("tr"), td = document.createElement("td"); td.textContent = quand(q[0], true); tr.appendChild(td);
        S.forEach(({ i }) => { const c = document.createElement("td"); c.textContent = q[1][i] == null ? "—" : fmt(q[1][i], (String(q[1][i]).split(".")[1] || "").length); c.style.fontVariantNumeric = "tabular-nums"; tr.appendChild(c); }); t.appendChild(tr); });
      tw.appendChild(t);
    }
    zone.querySelectorAll("[data-cbper]").forEach((b) => b.onclick = () => { if (o.onPeriode) o.onPeriode(b.dataset.cbper); else panneau(zone, h, Object.assign({}, o, { periode: b.dataset.cbper })); });
    const bc = zone.querySelector('[data-cb="csv"]'); if (bc) bc.onclick = () => { if (o.onCsv) o.onCsv(csv(h)); };
    const be = zone.querySelector('[data-cb="eff"]'); if (be) be.onclick = () => { if (!be.dataset.sur) { be.dataset.sur = "1"; be.textContent = "Confirmer : effacer les courbes de cet appareil"; be.classList.add("ko"); return; } if (o.onEffacer) o.onEffacer(); };
  }
  // la largeur change (téléphone tourné, fenêtre redimensionnée) : les courbes ouvertes sont redessinées
  let tRe = 0;
  if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("resize", () => { clearTimeout(tRe); tRe = setTimeout(() => { zones.forEach((z) => { if (!document.body.contains(z)) { zones.delete(z); return; } if (z.__cb) panneau(z, z.__cb.h, z.__cb.o); }); }, 250); });

  G.COURBES = { UNITES, MESURE, COULEURS, PERIODES, GARDE, MAXPTS, TROU, texte, valeurs, ajoute, range, groupes, graduations, reperes, panneau, csv };
})(typeof window !== "undefined" ? window : globalThis);
