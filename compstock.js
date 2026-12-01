/* Fichier unique « Composants et stock » : références fournisseurs + quantités en stock.
   Exporté en Excel depuis Mon stock, modifiable dans Excel / LibreOffice / Google Sheets, puis réimporté. */
(function (G) {
  "use strict";
  const COLS = ["Rubrique", "Désignation", "Fournisseur", "Référence", "Autres références", "Prix ≈ €", "En stock", "Unité", "Utilisé par les montages", "Clé (ne pas modifier)"];
  const C = { rub: 0, nom: 1, fou: 2, ref: 3, aut: 4, prix: 5, q: 6, u: 7, usage: 8, cle: 9 };
  const slug = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  const nkey = (nom) => "n:" + String(nom).toLowerCase().replace(/\s+/g, " ").trim();
  // quels montages utilisent chaque composant (réglages par défaut + tous les niveaux)
  function usages(KIT, ELEC) {
    const U = {}; if (!KIT) return U;
    Object.keys(KIT.KITS).forEach((id) => {
      const t = ((ELEC || []).find((e) => e.id === id) || {}).titre || id, K = KIT.KITS[id], nivs = (K.niveaux || [[undefined]]).map((n) => n[0]);
      nivs.forEach((nv) => { let r; try { r = KIT.calc(id, nv ? { niveau: nv } : {}); } catch (e) { return; }
        (r.bom || []).forEach((x) => { const k = x[5]; if (k && /^lib:/.test(k)) { const a = (U[k] = U[k] || []); const tt = t.split(" (")[0]; if (!a.includes(tt)) a.push(tt); } }); });
    });
    return U;
  }
  // lignes par défaut (sans les modifications de l'utilisateur)
  function base(o) {
    const LIB = (o.KIT && o.KIT.LIB) || {}, REF = o.REFCOMP || [], U = o.usage || {}, rows = [], vu = new Set(), grp = {};
    REF.forEach((x) => { if (x[4]) (grp[x[4]] = grp[x[4]] || []).push(x); });
    REF.forEach((x) => {
      const [rub, des, fou, ref, lk] = x;
      if (lk && LIB[lk]) {
        const k = "lib:" + lk; if (vu.has(k)) return; vu.add(k);
        const g0 = grp[lk], i0 = Math.max(0, g0.findIndex((y) => y[3] && y[3] !== "à trouver")), g = [g0[i0]].concat(g0.filter((y, i) => i !== i0)), autres = g.slice(1).map((y) => `${y[2]} ${y[3]} (${y[1].length > 50 ? y[1].slice(0, 48) + "…" : y[1]})`);
        if (LIB[lk].ref) autres.push(LIB[lk].ref);
        rows.push({ k, rub: g[0][0], nom: LIB[lk].nom, fou: g[0][2], ref: g[0][3], aut: autres.join(" ; "), prix: LIB[lk].prix || "", usage: (U[k] || []).join(", "), libNom: des });
      } else {
        const k = "ref:" + slug(des); if (vu.has(k)) return; vu.add(k);
        rows.push({ k, rub, nom: des, fou: fou || "", ref: ref || "", aut: "", prix: "", usage: "" });
      }
    });
    const PB = o.PCBBOM;
    if (PB && PB.pieces) { const nb = {}; Object.values(PB.cartes || {}).forEach((c) => Object.keys(c.pieces).forEach((k) => { nb[k] = (nb[k] || 0) + 1; }));
      Object.keys(PB.pieces).forEach((pk) => { if (pk === "pcb") return; const k = "pcb:" + pk; if (vu.has(k)) return; vu.add(k); const p = PB.pieces[pk];
        rows.push({ k, rub: "CIRCUITS IMPRIMÉS (CARTES KICAD)", nom: p.nom, fou: p.fou, ref: p.ref, aut: p.aut, prix: p.prix || "", usage: nb[pk] ? nb[pk] + " carte(s) KiCad" : "" }); }); }
    Object.keys(LIB).forEach((lk) => { const k = "lib:" + lk; if (vu.has(k)) return; vu.add(k);
      rows.push({ k, rub: "AUTRES COMPOSANTS DES MONTAGES", nom: LIB[lk].nom, fou: String(LIB[lk].ou || "").split(",")[0].trim(), ref: LIB[lk].ref || "", aut: LIB[lk].ou || "", prix: LIB[lk].prix || "", usage: (U[k] || []).join(", ") }); });
    return rows;
  }
  // lignes complètes : défaut + modifications + stock (+ composants ajoutés à la main)
  function lignes(o) {
    const st = o.stock || {}, P = o.perso || {}, rows = base(o).map((r) => Object.assign({}, r, P[r.k] || {})), vu = new Set(rows.map((r) => r.k));
    Object.keys(st).forEach((k) => { if (vu.has(k)) return; vu.add(k); const s = st[k], p = P[k] || {};
      rows.push({ k, rub: p.rub || (/^pcb:/.test(k) ? "CIRCUITS IMPRIMÉS (CARTES KICAD)" : "AJOUTÉS PAR TOI"), nom: s.nom || k.replace(/^n:/, ""), fou: p.fou != null ? p.fou : String(s.ou || "").split(",")[0].trim(), ref: p.ref != null ? p.ref : s.ref || "", aut: p.aut || "", prix: p.prix != null ? p.prix : "", usage: "" }); });
    Object.keys(P).forEach((k) => { if (vu.has(k)) return; vu.add(k); const p = P[k]; if (!p.nom) return; rows.push(Object.assign({ k, rub: "AJOUTÉS PAR TOI", fou: "", ref: "", aut: "", prix: "", usage: "" }, p)); });
    rows.forEach((r) => { const s = st[r.k]; r.q = s ? Number(s.q) || 0 : 0; r.u = s ? s.u || "" : ""; });
    return rows;
  }
  function tableau(o) {
    const R = lignes(o);
    return [COLS].concat(R.map((r) => [r.rub, r.nom, r.fou, r.ref, r.aut, r.prix === "" ? "" : Number(r.prix) || r.prix, r.q || "", r.u, r.usage, r.k]));
  }
  const AIDE = [["Fichier « Composants et stock » — Atelier Créateur (Oodadou)"], [""],
    ["C'est à la fois la liste des références fournisseurs et ton stock de composants électroniques."],
    ["1. Dans l'appli : Mon stock › Composants électroniques › « Exporter (Excel) »."],
    ["2. Ouvre le fichier dans Excel, LibreOffice ou Google Sheets. Modifie la colonne « En stock » (cases jaunes), les fournisseurs, les références, les prix."],
    ["3. Pour ajouter un composant : ajoute une ligne en bas avec au moins la Désignation (laisse la Clé vide)."],
    ["4. Enregistre au format Excel (.xlsx) ou CSV, puis dans l'appli : « Importer le fichier » ; l'appli montre ce qui change avant d'appliquer."],
    [""], ["Règles :"],
    ["• Ne modifie pas la colonne « Clé » : c'est elle qui relie la ligne aux montages (liste de courses, sortie du stock au lancement d'un projet)."],
    ["• « En stock » vide ou 0 = pas en stock. Les virgules sont acceptées (1,5)."],
    ["• Une ligne supprimée du fichier ne supprime rien dans l'appli (mets 0 dans « En stock » pour retirer un article)."],
    ["• Tu peux trier, filtrer, ajouter des colonnes : l'appli retrouve ses colonnes par leur titre."],
    ["• Le même fichier passe d'un appareil à l'autre (PC → téléphone) : exporte sur l'un, importe sur l'autre."]];
  function classeur(o) {
    const T = tableau(o);
    return G.XLSX.ecrire([{ nom: "Composants et stock", lignes: T, entete: true, largeurs: [26, 50, 18, 26, 40, 9, 9, 8, 40, 18], gris: [C.cle], saisie: [C.q] }, { nom: "Mode d'emploi", lignes: AIDE, largeurs: [130] }]);
  }
  const num = (v) => { if (typeof v === "number") return v; const s = String(v == null ? "" : v).replace(/\s/g, "").replace(",", "."); if (s === "") return 0; const n = parseFloat(s); return isFinite(n) ? n : NaN; };
  // analyse d'un fichier réimporté (feuilles lues par XLSX.lire, ou lignes CSV) → ce qui change
  function analyser(feuilles, o) {
    if (Array.isArray(feuilles) && feuilles.length && Array.isArray(feuilles[0])) feuilles = [{ nom: "CSV", lignes: feuilles }];
    let F = null, h = -1;
    for (const f of feuilles) { const i = f.lignes.findIndex((l) => (l || []).some((c) => /^d[ée]signation$/i.test(norm(c)))); if (i >= 0) { F = f; h = i; break; } }
    if (!F) throw new Error("colonne « Désignation » introuvable : ce n'est pas le fichier « Composants et stock » exporté par l'appli");
    const H = F.lignes[h].map((c) => norm(c).toLowerCase()), col = (re) => H.findIndex((c) => re.test(c));
    const ix = { rub: col(/^rubrique/), nom: col(/^d[ée]signation/), fou: col(/^fournisseur/), ref: col(/^r[ée]f[ée]rence/), aut: col(/^autres/), prix: col(/^prix/), q: col(/^en stock|^stock|^quantit/), u: col(/^unit/), cle: col(/^cl[ée]/) };
    if (ix.q < 0) throw new Error("colonne « En stock » introuvable");
    const D = {}; base(o).forEach((r) => { D[r.k] = r; });
    const st0 = o.stock || {}, P0 = o.perso || {}, st = JSON.parse(JSON.stringify(st0)), P = JSON.parse(JSON.stringify(P0));
    const res = { maj: [], ajout: [], retire: [], refs: [], erreurs: [], lignes: 0, absents: 0 }, vus = new Set();
    const get = (L, i) => (i >= 0 ? L[i] : undefined);
    F.lignes.slice(h + 1).forEach((L, n) => {
      if (!L || !L.some((c) => norm(c) !== "")) return;
      const nom = norm(get(L, ix.nom)), cle0 = norm(get(L, ix.cle)); if (!nom && !cle0) return;
      const k = cle0 || nkey(nom); if (vus.has(k)) { res.erreurs.push(`ligne ${h + n + 2} : « ${nom || k} » en double, ignorée`); return; } vus.add(k);
      res.lignes++;
      const q = num(get(L, ix.q)); if (isNaN(q) || q < 0) { res.erreurs.push(`ligne ${h + n + 2} : quantité « ${get(L, ix.q)} » illisible pour « ${nom} »`); return; }
      const d = D[k], fou = ix.fou >= 0 ? norm(get(L, ix.fou)) : undefined, ref = ix.ref >= 0 ? norm(get(L, ix.ref)) : undefined, aut = ix.aut >= 0 ? norm(get(L, ix.aut)) : undefined, rub = ix.rub >= 0 ? norm(get(L, ix.rub)) : undefined;
      const px = ix.prix >= 0 ? get(L, ix.prix) : undefined, prix = px === undefined || norm(px) === "" ? "" : num(px), u = ix.u >= 0 ? norm(get(L, ix.u)) : (st0[k] && st0[k].u) || "";
      // références modifiées → mémorisées (ou oubliées si on revient aux valeurs d'origine)
      const p = {}; if (d) { if (fou !== undefined && fou !== norm(d.fou)) p.fou = fou; if (ref !== undefined && ref !== norm(d.ref)) p.ref = ref; if (aut !== undefined && aut !== norm(d.aut)) p.aut = aut; if (prix !== "" && !isNaN(prix) && String(prix) !== String(d.prix)) p.prix = prix; if (rub && rub !== norm(d.rub)) p.rub = rub; if (nom && nom !== norm(d.nom)) p.nom = nom; }
      else { Object.assign(p, { nom: nom || k.replace(/^n:/, "") }); if (fou) p.fou = fou; if (ref) p.ref = ref; if (aut) p.aut = aut; if (prix !== "" && !isNaN(prix)) p.prix = prix; if (rub) p.rub = rub; }
      const avant = JSON.stringify(P0[k] || {}), apres = JSON.stringify(p);
      if (Object.keys(p).length) P[k] = p; else delete P[k];
      if (avant !== apres && (d || Object.keys(P0[k] || {}).length)) res.refs.push(nom || k);
      const q0 = st0[k] ? Number(st0[k].q) || 0 : 0, qq = Math.round(q * 100) / 100;
      if (qq > 0) { st[k] = { nom: (d && !p.nom ? d.nom : nom) || k, q: qq, u, ref: ref != null ? ref : (st0[k] || {}).ref || "", ou: fou != null ? fou : (st0[k] || {}).ou || "" }; if (!q0) res.ajout.push(`${nom} : ${String(qq).replace(".", ",")}`); else if (q0 !== qq) res.maj.push(`${nom} : ${String(q0).replace(".", ",")} → ${String(qq).replace(".", ",")}`); }
      else if (q0) { delete st[k]; res.retire.push(nom || k); }
    });
    res.absents = Object.keys(st0).filter((k) => !vus.has(k)).length;
    return { stock: st, perso: P, resume: res };
  }

  // ---------- les autres onglets du même fichier : bois et matériaux, produits de finition, outillage ----------
  const FIN = [["huile", "Huile de lin cuite", "L"], ["essence", "Essence de térébenthine / d'agrumes", "L"], ["cire", "Cire d'abeille", "g"], ["satur", "Saturateur / lasure", "L"], ["papier", "Papier de verre (feuilles)", ""], ["pinceau", "Pinceaux", ""], ["laine", "Laine d'acier 0000", ""]];
  const COLS_BOIS = ["Type", "Épaisseur (mm)", "Largeur (mm)", "Longueur (mm)", "Quantité", "Description (calculée)"];
  const champ = (it, k) => (it[k] == null || it[k] === "" ? "" : Number(it[k]));
  function feuilleBois(o) {
    const T = (o.STOCK && o.STOCK.TYPES) || {}, L = o.bois || [];
    return [COLS_BOIS].concat(L.map((it) => [T[it.t] ? T[it.t].label : it.t, it.t === "palette" || it.t === "tube" ? "" : champ(it, "e"), it.t === "palette" ? "" : it.t === "panneau" ? champ(it, "W") : champ(it, "w"), it.t === "palette" ? "" : champ(it, "L"), Number(it.q) || 1, o.STOCK ? o.STOCK.desc(it) : ""]));
  }
  function feuilleFin(o) { const st = o.fin || {}; return [["Produit", "Quantité", "Unité", "Clé (ne pas modifier)"]].concat(FIN.map(([k, l, u]) => [l, st[k] || "", u, k])); }
  function feuilleOutils(o) {
    const O = o.OUTILLAGE, H = o.outils || {}; if (!O) return null;
    const R = [["Rubrique", "Outil", "Priorité (1 indispensable)", "Sert à", "Références", "Où l'acheter", "J'ai (x)", "Clé (ne pas modifier)"]];
    O.S.forEach((s) => s.r.forEach((r) => { const k = O.key(s, r); R.push([s.t, r[0], r[1], r[2], r[3], r[4], H[k] ? "x" : "", k]); }));
    return R;
  }
  const AIDE2 = [["Fichier « Mon stock » — Atelier Créateur (Oodadou)"], [""], ["Un seul fichier pour tout ton stock : composants électroniques (avec les références fournisseurs), bois et matériaux, produits de finition, outillage."],
    ["Exporter : Mon stock › « Exporter tout mon stock (Excel) ». Modifier dans Excel, LibreOffice ou Google Sheets. Réimporter : « Importer le fichier » ; l'appli montre ce qui change avant d'appliquer."], [""],
    ["Onglet « Composants et stock » : colonne « En stock » (cases jaunes). Ne pas modifier la colonne « Clé ». Ligne ajoutée en bas = nouveau composant. Mettre 0 pour retirer un article."],
    ["Onglet « Bois et matériaux » : une ligne par article. Type : Planche / lame, Tasseau / carrelet / chevron, Panneau, Tube acier carré, Palette EUR. Cotes en mm (tube : côté dans « Largeur »). Cet onglet REMPLACE la liste de l'appli : une ligne supprimée = article retiré."],
    ["Onglet « Produits de finition » : quantités (litres, grammes ou nombre)."], ["Onglet « Outillage » : un x dans « J'ai » pour chaque outil que tu possèdes."], [""],
    ["Un onglet supprimé du fichier n'est pas touché à l'import. Le même fichier sert à passer le stock d'un appareil à l'autre."]];
  function classeurTout(o) {
    const T = tableau(o), F = [{ nom: "Composants et stock", lignes: T, entete: true, largeurs: [26, 50, 18, 26, 40, 9, 9, 8, 40, 18], gris: [C.cle], saisie: [C.q] },
      { nom: "Bois et matériaux", lignes: feuilleBois(o), entete: true, largeurs: [30, 14, 14, 14, 10, 40], saisie: [1, 2, 3, 4], gris: [5] },
      { nom: "Produits de finition", lignes: feuilleFin(o), entete: true, largeurs: [40, 10, 8, 16], saisie: [1], gris: [3] }];
    const ou = feuilleOutils(o); if (ou) F.push({ nom: "Outillage", lignes: ou, entete: true, largeurs: [26, 44, 10, 30, 50, 24, 8, 30], saisie: [6], gris: [7] });
    F.push({ nom: "Mode d'emploi", lignes: AIDE2, largeurs: [140] });
    return G.XLSX.ecrire(F);
  }
  const feuille = (F, re) => (Array.isArray(F) ? F.find((f) => f && f.nom && re.test(f.nom)) : null);
  const corps = (f) => (f.lignes || []).slice(1).filter((l) => l && l.some((c) => norm(c) !== ""));
  // analyse de tout le fichier : chaque onglet présent est comparé à l'appli
  function analyserTout(F, o) {
    const out = { composants: null, bois: null, fin: null, outils: null, erreurs: [] };
    if (Array.isArray(F) && F.length && Array.isArray(F[0])) { out.composants = analyser(F, o); return out; }   // CSV : composants
    if (feuille(F, /^composants/i) || F.some((f) => (f.lignes || []).some((l) => (l || []).some((c) => /^d[ée]signation$/i.test(norm(c)))))) { try { out.composants = analyser(F.filter((f) => !/^(bois|produits|outillage|mode)/i.test(f.nom)), o); } catch (e) { out.erreurs.push("Composants : " + e.message); } }
    const fb = feuille(F, /^bois/i);
    if (fb) { const T = (o.STOCK && o.STOCK.TYPES) || {}, typ = (v) => { const n = norm(v).toLowerCase(); if (!n) return null; return Object.keys(T).find((k) => k === n || T[k].label.toLowerCase() === n) || Object.keys(T).find((k) => T[k].label.toLowerCase().startsWith(n.slice(0, 5)) || n.startsWith(k)) || null; };
      const L = [], err = []; corps(fb).forEach((l, i) => { const t = typ(l[0]); if (!t) { err.push(`ligne ${i + 2} : type « ${l[0]} » inconnu`); return; }
        const q = Math.max(1, Math.round(num(l[4]) || 1)), it = { t, q }, e = num(l[1]), w = num(l[2]), Lg = num(l[3]);
        if (t === "planche" || t === "carre") Object.assign(it, { e, w, L: Lg }); else if (t === "panneau") Object.assign(it, { e, W: w, L: Lg }); else if (t === "tube") Object.assign(it, { w, e: w, L: Lg });
        if (o.STOCK && !o.STOCK.valid(it)) { err.push(`ligne ${i + 2} : cotes manquantes pour « ${l[0]} »`); return; } L.push(it); });
      const d = (x) => (o.STOCK ? o.STOCK.desc(x) + " × " + x.q : JSON.stringify(x)), avant = (o.bois || []).map(d), apres = L.map(d);
      out.bois = { liste: L, ajout: apres.filter((x) => !avant.includes(x)), retire: avant.filter((x) => !apres.includes(x)), erreurs: err }; }
    const ff = feuille(F, /^produits/i);
    if (ff) { const st = {}, maj = []; corps(ff).forEach((l) => { const k = norm(l[3]) || (FIN.find((x) => x[1].toLowerCase() === norm(l[0]).toLowerCase()) || [])[0]; if (!k) return; const q = num(l[1]); if (q > 0) st[k] = q; const q0 = (o.fin || {})[k] || 0; if ((q > 0 ? q : 0) !== q0) maj.push(`${norm(l[0])} : ${String(q0 || 0).replace(".", ",")} → ${String(q > 0 ? q : 0).replace(".", ",")}`); });
      out.fin = { stock: st, maj }; }
    const fo = feuille(F, /^outillage/i);
    if (fo && o.OUTILLAGE) { const H = {}, oui = [], non = [], H0 = o.outils || {}, cles = new Set(); o.OUTILLAGE.S.forEach((s) => s.r.forEach((r) => cles.add(o.OUTILLAGE.key(s, r))));
      corps(fo).forEach((l) => { const k = norm(l[7]); if (!cles.has(k)) return; const a = /^(x|oui|o|1|✓|✔|yes|y)$/i.test(norm(l[6])); if (a) H[k] = 1; if (a && !H0[k]) oui.push(norm(l[1])); if (!a && H0[k]) non.push(norm(l[1])); });
      Object.keys(H0).forEach((k) => { if (!cles.has(k)) H[k] = H0[k]; });
      out.outils = { coches: H, oui, non }; }
    return out;
  }
  G.COMPSTOCK = { COLS, usages, lignes, tableau, classeur, analyser, base, FIN, classeurTout, analyserTout };
})(typeof window !== "undefined" ? window : globalThis);
