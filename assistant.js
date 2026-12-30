/* Assistant hors ligne (gratuit, sans compte ni clé) :
   lit une description en français, en tire les cotes, quantités, bois, panneaux, usage,
   classe les modèles du catalogue et prépare leurs réglages. */
(function (G) {
  "use strict";
  const N = (x) => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const STOP = new Set("avec pour dans comme veux voudrais faire fabriquer construire realiser une des les un le la de du en et ou au aux sur sous qui que quoi mon ma mes ton ta tes son sa ses petit petite grand grande gros grosse bien tres plus moins cm mm metre metres environ fait faite maison simple joli jolie beau belle style type genre modele idee objet chose truc bois massif chene pin douglas palette metal acier fer inox resine autoclave sapin meleze hetre noyer frene erable merisier contreplaque osb mdf melamine exterieur interieur jardin hauteur largeur longueur profondeur diametre epaisseur".split(" "));
  // synonymes : mot tapé -> mots du catalogue
  const SYN = {
    tele: "tv television meuble tele", tv: "tele television", telé: "tele", dressing: "penderie armoire vetements", penderie: "dressing armoire",
    chevet: "table de nuit", commode: "tiroirs", buffet: "bahut enfilade", enfilade: "bahut buffet", vaisselier: "bahut", console: "entree",
    etagere: "bibliotheque tablettes", etageres: "bibliotheque tablettes", bibliotheque: "etagere livres", rangement: "etagere caisson casier",
    tabouret: "assise", chaise: "assise siege", fauteuil: "siege assise", canape: "banquette sofa", sofa: "canape banquette", banquette: "banc canape",
    bureau: "table travail", plateau: "table", table: "plateau", lit: "couchage sommier", sommier: "lit lattes", berceau: "lit bebe",
    potager: "jardiniere carre bac legumes", jardiniere: "bac potager", composteur: "compost", poulailler: "poules", clapier: "lapin",
    niche: "chien", chat: "griffoir arbre", nichoir: "oiseaux", mangeoire: "oiseaux", hotel: "insectes",
    lampe: "luminaire eclairage", luminaire: "lampe suspension applique", suspension: "lampe luminaire", led: "ruban bandeau eclairage",
    etabli: "atelier", servante: "outils chariot", scie: "atelier coupe", ponceuse: "poncage",
    jouet: "enfant jeu", jeu: "jeux", cabane: "enfant abri", balancoire: "portique", toboggan: "portique", bac: "sable",
    bol: "tournage", saladier: "tournage bol", vase: "tournage", stylo: "tournage", toupie: "tournage",
    barbecue: "plancha brasero grill", brasero: "feu barbecue", banc: "assise", pergola: "tonnelle ombre", terrasse: "lames platelage",
    cloture: "palissade", portail: "portillon", abri: "cabanon remise", remise: "abri cabanon", van: "fourgon camping amenagement", fourgon: "van", camping: "van", campingcar: "van", tiny: "van",
    miroir: "cadre", cadre: "tableau photo", horloge: "pendule", porte: "manteau", patere: "porte manteau", vin: "bouteilles casier",
    couteau: "forge lame", forge: "fonte", fonderie: "fonte alu", ruche: "abeilles", velo: "bicyclette", kayak: "paddle",
  };
  const BOIS_KW = [[/\bchenes?\b/, "chene"], [/\bdouglas|meleze\b/, "douglas"], [/\bautoclaves?|traite (classe|cl\.?) ?4|bois traite\b/, "autoclave"], [/\bpalettes?\b/, "palette"], [/\b(pin|sapin|epicea)s?\b/, "pin"]];
  const ESS_KW = [["noyer", "noyer"], ["hetre", "hetre"], ["frene", "frene"], ["erable", "erable"], ["merisier", "merisier"], ["chataignier", "chataignier"], ["robinier|acacia", "robinier"], ["olivier", "olivier"], ["peuplier", "peuplier"], ["cedre", "cedre"], ["recup|recuperation|vieilles? poutres?", "recup"]];
  const PAN_KW = [[/contre-?plaque|\bcp\b|multiplis?/, "CP18"], [/\bosb\b/, "OSB18"], [/melamine|agglo/, "MEL18"], [/\bmdf\b|medium/, "MDF18"], [/lamelle|lc\b/, "LC18"], [/planches? collees|bois massif/, "lames"]];
  const COUNT_KW = [
    ["tir", /(\d+)\s*tiroirs?/], ["por", /(\d+)\s*portes?\b/], ["n", /(\d+)\s*(tablettes?|etageres?|niveaux|etages|plateaux)/], ["sep", /(\d+)\s*(separations?|cloisons?|colonnes?)/],
    ["places", /(\d+)\s*(places|personnes|couverts|convives)/], ["marches", /(\d+)\s*marches/], ["nb", /(\d+)\s*(pieces|exemplaires|crochets|pateres|caissettes|bacs|couteaux|cases)/],
  ];
  const WORDNUM = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, douze: 12 };

  function toMM(v, u, hint) {
    v = Number(String(v).replace(",", "."));
    if (!(v > 0)) return null;
    if (u === "mm") return v; if (u === "cm") return v * 10; if (u === "m") return v * 1000;
    if (hint === "mm") return v; if (hint === "m") return v * 1000;
    if (hint === "cm") return v * 10;
    if (v < 10 && String(v).includes(".")) return v * 1000; // 1.2 -> 1,2 m
    return v <= 300 ? v * 10 : v; // sans unité : cm pour les petits nombres, mm au-delà
  }

  function analyse(txt) {
    let t = N(txt).replace(/(\d),(\d)/g, "$1.$2").replace(/[ø⌀]/g, " diam ").replace(/(\d+)\s*m\s*(\d{2})\b/g, "$1.$2 m");
    Object.keys(WORDNUM).forEach((w) => { t = t.replace(new RegExp("\\b" + w + "\\s+(?=(tiroirs?|portes?|tablettes?|etageres?|niveaux|places|personnes|marches|cloisons?|colonnes?|couverts|cases|bacs)\\b)", "g"), WORDNUM[w] + " "); });
    const out = { dims: {}, counts: {}, notes: [], txt: t };
    const units = (t.match(/\d\s*(mm|cm|m)\b/g) || []).map((s) => s.replace(/[\d\s]/g, ""));
    const hint = units.length && units.every((u) => u === units[0]) ? units[0] : null;
    const NUM = "(\\d+(?:\\.\\d+)?)\\s*(mm|cm|m)?";
    // triplets / paires : 120x60x75, 120 x 60, 1200*600
    const tri = t.match(new RegExp(NUM + "\\s*[x×*]\\s*" + NUM + "(?:\\s*[x×*]\\s*" + NUM + ")?"));
    if (tri) {
      const u = tri[6] || tri[4] || tri[2] || null, a = toMM(tri[1], tri[2] || u, hint), b = toMM(tri[3], tri[4] || u, hint), c = tri[5] ? toMM(tri[5], tri[6] || u, hint) : null;
      out.dims.L = a; out.dims.lP = b; if (c) out.dims.H = c; out.triplet = !!c;
    }
    const KW = [["L", "longueur", "long|longue"], ["l", "largeur", "large"], ["P", "profondeur", "profond|prof"], ["H", "hauteur", "haut|haute|ht"], ["D", "diametre|diam", "diam"], ["E", "epaisseur", "epais|ep"]];
    KW.forEach(([k, nom, adj]) => {
      const m = t.match(new RegExp("\\b(?:" + nom + ")\\b\\s*(?:de|:|=|totale?|d'environ|environ)?\\s*" + NUM)) || t.match(new RegExp(NUM + "\\s*(?:de\\s*|d')?\\b(?:" + nom + "|" + adj + ")\\b"));
      if (m) { const v = toMM(m[1], m[2], hint); if (v) out.dims[k] = v; }
    });
    { const m = t.match(new RegExp("(?:niche|espace|emplacement|place dispo\\w*|largeur dispo\\w*|entre (?:les |deux )?murs?)\\s*(?:de|d'environ|:)?\\s*" + NUM)) || t.match(new RegExp("(?:pas plus de|maxi(?:mum)?|max)\\s*(?:de\\s*)?" + NUM));
      if (m) { const v = toMM(m[1], m[2], hint); if (v) { out.max = v; if (out.dims.L == null && out.dims.l == null) out.dims.L = v - 10; else ["L", "l"].forEach((q) => { if (out.dims[q] > v - 10) out.dims[q] = v - 10; }); } } }
    if (!Object.keys(out.dims).length) { const m = t.match(/(\d+(?:\.\d+)?)\s*(mm|cm|m)\b/); if (m) out.dims.G = toMM(m[1], m[2], hint); }
    if (out.dims.lP && out.dims.l == null && out.dims.P == null) out.dims.l = out.dims.P = out.dims.lP;
    delete out.dims.lP;
    COUNT_KW.forEach(([k, re]) => { const m = t.match(re); if (m) out.counts[k] = Number(m[1]); });
    for (const [re, b] of BOIS_KW) if (re.test(t)) { out.bois = b; break; }
    for (const [re, e] of ESS_KW) if (new RegExp("\\b(" + re + ")").test(t)) { out.bois = "libre"; out.essence = e; break; }
    for (const [re, p] of PAN_KW) if (re.test(t)) { out.panneau = p; break; }
    const ep = t.match(/(\d+)\s*mm\s*(?:d'?epaisseur|epais)|(?:contre-?plaque|osb|mdf|melamine|panneaux?)\s*(?:de\s*)?(\d+)\s*(?:mm)?/); if (ep) out.ep = Number(ep[1] || ep[2]);
    if (out.dims.G != null && out.ep && Math.abs(out.dims.G - out.ep) < 1) delete out.dims.G;
    if (/\b(metal|acier|fer|tube|tubes|soude|soudure|industriel)\b/.test(t)) out.metal = true;
    if (/\b(exterieur|dehors|jardin|terrasse|balcon|pluie|intemperies)\b/.test(t)) out.ext = true;
    if (/\b(enfant|bebe|gamin|petit garcon|petite fille|montessori)\b/.test(t)) out.enfant = true;
    { const b = t.match(/budget\s*(?:de|max(?:imum)?|:)?\s*(\d+)|(\d+)\s*(?:€|euros?)\b/); if (b) out.budget = Number(b[1] || b[2]); }
    if (/\b(pas cher|economique|petit budget|recup|gratuit)\b/.test(t)) out.eco = true;
    return out;
  }

  function tokens(t) {
    const base = N(t).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w) && !/^\d/.test(w));
    const all = new Set(base); base.forEach((w) => { const s = SYN[w] || SYN[w.replace(/s$/, "")]; if (s) s.split(" ").forEach((x) => x.length > 2 && all.add("~" + x)); });
    return [...all];
  }
  const has = (H, w) => { const x = w.replace(/^~/, ""); return H.includes(x) || (x.length > 4 && H.includes(x.replace(/(s|x|es)$/, ""))) || (x.length > 5 && H.includes(x.slice(0, -2))); };

  /* classement : titre > mots-clés > résumé > reste (étapes) ; synonymes à demi-poids ; bonus matière / extérieur */
  function rank(txt, CAT, n, T2) {
    const toks = tokens(txt); if (!toks.length) return [];
    const a = analyse(txt), first = toks.find((w) => w[0] !== "~");
    const sc = CAT.map((c, i) => {
      if (!["com", "pal", "tour2", "fiche", "calc"].includes(c.src)) return null;
      const T = N(c.g.titre), M = N((c.g.mots || "") + " " + (c.g.resume || "")), Hh = N(c.hay);
      let s = 0, hit = 0;
      toks.forEach((w) => { const k = w[0] === "~" ? 0.5 : 1; if (has(T, w)) { s += 4 * k; hit++; } else if (has(M, w)) { s += 2 * k; hit++; } else if (has(Hh, w)) s += 0.4 * k; });
      if (!hit) return null;
      if (first && T.startsWith(first.replace(/s$/, ""))) s += 2;
      if (c.src === "fiche" || c.src === "calc") s *= 0.6;
      const ps = c.g.params || [];
      if (a.metal && ps.some((d) => d.id === "structure")) s += 1.5;
      if (a.metal && c.cat === "Métal") s += 1.5;
      if (a.ext && (c.g.ext || /jardin|exterieur/.test(Hh))) s += 1;
      if (a.enfant && c.cat === "Enfants") s += 1;
      if (a.bois === "palette" && (c.src === "pal" || ps.some((d) => d.id === "bois" && d.options.some((o) => o[0] === "palette")))) s += 1.5;
      if (a.dims.D && ps.some((d) => d.id === "D")) s += 0.5;
      return { i, c, s };
    }).filter(Boolean).sort((x, y) => y.s - x.s).slice(0, 20);
    // budget : pénalise les modèles nettement plus chers (calcul aux cotes demandées)
    if (a.budget && G.COMMERCE) sc.forEach((x) => { if (x.c.src !== "com") return; try { const r = G.COMMERCE.calc(x.c.id, params(x.c, a, T2).params); x.prix = r.budget; if (r.budget > a.budget * 1.2) x.s -= Math.min(4, (r.budget / a.budget - 1) * 3); } catch (e) { /* ignore */ } });
    // départage par la compatibilité des cotes demandées
    if (Object.keys(a.dims).length || Object.keys(a.counts).length) sc.forEach((x) => { if (x.c.src === "fiche" || x.c.src === "calc") return; try { const pr = params(x.c, a, T2); x.s += 0.5 * pr.applied.length - 1.5 * pr.horsLimites.length; } catch (e) { /* ignore */ } });
    sc.sort((x, y) => y.s - x.s);
    const best = sc.length ? sc[0].s : 0;
    return sc.filter((x) => x.s >= best * 0.45).slice(0, n || 6);
  }

  /* rôle d'un paramètre numérique d'après son id et son libellé */
  function role(d) {
    const l = N(d.label);
    if (/du matelas/.test(l)) return /^longueur/.test(l) ? "Lm" : "lm";
    if (/^(ep_l|la_l|lg_l)$/.test(d.id) || /mes planches|des pieds|socle|lames|baguettes|rebord|cadre\b|resine|levier|riviere|vue/.test(l)) return null;
    if (/^longueur|^longueur totale/.test(l)) return "L";
    if (/^largeur/.test(l)) return "l";
    if (/^profondeur/.test(l)) return "P";
    if (/^hauteur/.test(l)) return "H";
    if (/^diametre/.test(l)) return "D";
    if (/^epaisseur/.test(l)) return "E";
    if (/^cote/.test(l)) return "C";
    return null;
  }

  /* prépare les réglages d'un modèle à partir de l'analyse */
  function params(entry, a, T2) {
    const ps = entry.src === "tour2" && T2 ? (T2.IT.find((x) => x.id === entry.id) || {}).params || [] : entry.g.params || [];
    const out = {}, applied = [], horsLimites = [];
    const roles = {}; ps.forEach((d) => { if (d.min != null && d.type !== "select") { const r = role(d); if (r && !roles[r]) roles[r] = d; } });
    const want = Object.assign({}, a.dims);
    // une seule cote "largeur" donnée : sert de largeur ou de longueur selon le modèle
    if (want.L != null && !roles.L && roles.l && want.l == null) { want.l = want.L; delete want.L; }
    if (a.triplet && roles.l && roles.P && !a.dims.P) { want.l = a.dims.L; want.P = a.dims.l; delete want.L; }
    else if (a.triplet && !roles.L && roles.l && roles.P) { want.l = a.dims.L; want.P = a.dims.l; }
    if (want.P == null && want.l != null && !roles.l && roles.P) want.P = want.l;
    if (roles.Lm && want.L && (want.l || want.P)) { const a2 = [want.L, want.l || want.P].sort((x, y) => y - x); if (a2[0] >= 1500) { want.Lm = a2[0]; want.lm = a2[1]; delete want.L; delete want.l; delete want.P; } }
    if (want.G != null) { const r = ["L", "D", "l", "H", "C", "P"].find((q) => roles[q]); if (r) want[r] = want.G; }
    if (want.C == null && roles.C && (want.L || want.l)) want.C = want.L || want.l;
    if (want.D == null && roles.D && want.L && !roles.L) want.D = want.L;
    Object.keys(roles).forEach((r) => {
      const d = roles[r], v = want[r]; if (v == null) return;
      let x = Math.round(v); if (x < d.min || x > d.max) { horsLimites.push(`${d.label} ${Math.round(v)} mm (possible : ${d.min}–${d.max})`); x = Math.min(d.max, Math.max(d.min, x)); }
      out[d.id] = x; applied.push(`${d.label.toLowerCase()} ${x} mm`);
    });
    // quantités
    const cnt = (id, v) => { const d = ps.find((q) => q.id === id && q.min != null); if (!d || v == null) return false; const x = Math.min(d.max, Math.max(d.min, v)); if (x !== v) horsLimites.push(`${d.label} ${v} (possible : ${d.min}–${d.max})`); out[id] = x; applied.push(`${d.label.toLowerCase()} ${x}`); return true; };
    ["tir", "por", "n", "sep"].forEach((k) => cnt(k, a.counts[k]));
    if (a.counts.nb != null) cnt("nb", a.counts.nb) || cnt("n", a.counts.nb);
    if (a.counts.places != null) { const d = ps.find((q) => /places|personnes|couverts/.test(N(q.label))); if (d) cnt(d.id, a.counts.places);
      else if (roles.L && out[roles.L.id] == null && /table|banc/.test(N(entry.g.titre))) { const d2 = roles.L, v = Math.ceil(a.counts.places / 2) * 600 + (a.counts.places % 2 ? 0 : 0), x = Math.min(d2.max, Math.max(d2.min, v)); if (x !== v) horsLimites.push(`${d2.label} ${v} mm pour ${a.counts.places} personnes (possible : ${d2.min}–${d2.max})`); out[d2.id] = x; applied.push(`${d2.label.toLowerCase()} ${x} mm (${a.counts.places} personnes, 60 cm chacune)`); } }
    // matières
    const sel = (id, v, lab) => { const d = ps.find((q) => q.id === id && q.type === "select"); if (d && d.options.some((o) => o[0] === v)) { out[id] = v; applied.push(lab || (d.options.find((o) => o[0] === v)[1]).split(" (")[0].replace(/^Magasin : |^Récup : /, "").toLowerCase()); return true; } return false; };
    if (a.bois) { if (!sel("bois", a.bois) && a.bois === "libre" && a.essence) { /* pas de bois libre sur ce modèle */ } }
    if (a.bois === "libre" && a.essence) sel("essence", a.essence);
    if (a.panneau) sel("panneau", a.panneau);
    if (a.ep) { const d = ps.find((q) => q.id === "ep"); if (d) { const best = d.options.map((o) => Number(o[0])).reduce((p, c) => (Math.abs(c - a.ep) < Math.abs(p - a.ep) ? c : p)); out.ep = String(best); applied.push(`panneaux ${best} mm`); } }
    if (a.metal) sel("structure", "metal", "structure métal");
    if (a.ext && !a.bois) { const d = ps.find((q) => q.id === "bois"); if (d && !d.options.some((o) => o[0] === (out.bois || d.def) && ["douglas", "autoclave"].includes(o[0]))) sel("bois", d.options.some((o) => o[0] === "douglas") ? "douglas" : "autoclave"); }
    return { params: out, applied, horsLimites };
  }

  /* résumé lisible de ce que l'assistant a compris */
  function compris(a) {
    const f = (v) => (v >= 1000 ? (v / 1000).toString().replace(".", ",") + " m" : Math.round(v / 10) / 1 + " cm").replace(/\.(\d)/, ",$1");
    const nm = { G: "dimension", L: "longueur", l: "largeur", P: "profondeur", H: "hauteur", D: "diamètre", E: "épaisseur" }, x = [];
    if (a.max) x.push(`place disponible ${f(a.max)} (meuble à ${f(a.max - 10)} pour le jeu)`);
    if (a.triplet) x.push(`dimensions ${f(a.dims.L)} × ${f(a.dims.l)} × ${f(a.dims.H)}`);
    else Object.keys(a.dims).forEach((k) => { if (a.max && (k === "L" || k === "l") && a.dims[k] === a.max - 10) return; if (a.dims[k] != null && !(k === "P" && a.dims.l === a.dims.P && !/prof/.test(a.txt))) x.push(`${nm[k]} ${f(a.dims[k])}`); });
    Object.keys(a.counts).forEach((k) => x.push(`${a.counts[k]} ${{ tir: "tiroirs", por: "portes", n: "tablettes / niveaux", sep: "séparations", places: "places", marches: "marches", nb: "pièces" }[k]}`));
    if (a.essence) x.push(a.essence); else if (a.bois) x.push({ chene: "chêne", pin: "pin", douglas: "douglas", autoclave: "autoclave", palette: "palette" }[a.bois]);
    if (a.panneau) x.push({ CP18: "contreplaqué", OSB18: "OSB", MEL18: "mélaminé", MDF18: "MDF", LC18: "lamellé-collé", lames: "bois massif" }[a.panneau]);
    if (a.budget) x.push("budget " + a.budget + " €");
    if (a.metal) x.push("métal"); if (a.ext) x.push("extérieur"); if (a.enfant) x.push("enfant");
    return x;
  }

  G.ASSIST = { analyse, rank, params, compris, tokens, toMM };
})(window);
