/* Planning de projet (séances + export calendrier .ics), fiches d'entretien, mode « je recycle ». */
(function (G) {
  "use strict";
  const N = (x) => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const fr = (d) => d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  // découpe d'un projet en séances à partir de l'estimation (heures) et des jours disponibles
  function planifier(r, est, debut, jours, hParSeance) {
    const h = Math.max(1, est ? est.h : 4), hs = Math.max(1, hParSeance || 3), fin = !!(r.ext || (r.g && r.g.ext) || /huile|vernis|lasure|saturateur|peinture|cire|finition/i.test((r.etapes || []).join(" "))), metal = (r.parts || []).some((p) => p.mat === "metal" || /^(TU|CORN|PLAT|TOLE|RD)/.test(p.stock || ""));
    const blocs = [["Courses et préparation", 1.5], ["Débit : découpe des pièces" + (metal ? " (et coupe du métal)" : ""), h * 0.35], ["Usinage, perçages, " + (metal ? "soudure" : "assemblages à blanc"), h * 0.2], ["Montage / collage", h * 0.3], ["Ponçage et finition, 1re couche", Math.max(1, h * 0.15)]];
    const bois = (r.parts || []).some((p) => p.mat !== "metal" && p.mat !== "resine"), ext = !!(r.ext || (r.g && r.g.ext));
    if (fin || bois) { blocs.push(["Finition : 2e couche (après 24 h de séchage, égrenage léger au grain 240)", 0.75]); if (!ext) blocs.push(["Finition : 3e couche fine ou cire, puis lustrage (bois utilisable 1 semaine après)", 0.75]); }
    const out = []; let d = new Date(debut + "T09:00:00"); const ok = (x) => jours.includes(x.getDay());
    let guard = 0; while (!ok(d) && guard++ < 14) d.setDate(d.getDate() + 1);
    blocs.forEach(([lab, hh]) => { let reste = hh; let i = 1; const n = Math.max(1, Math.ceil(hh / hs));
      while (reste > 0.01 && guard++ < 400) { const dur = Math.min(hs, reste); out.push({ date: ymd(d), label: lab + (n > 1 ? ` (${i}/${n})` : ""), h: Math.round(dur * 2) / 2 }); reste -= dur; i++;
        if (/collage|couche/.test(lab) && reste <= 0.01) d.setDate(d.getDate() + 1); // laisser sécher
        do { d.setDate(d.getDate() + 1); } while (!ok(d) && guard++ < 400); } });
    return out;
  }
  function ics(titre, events) {
    const now = new Date(), stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z"), esc = (t) => String(t).replace(/[,;\\]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
    let o = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Oodadou//Atelier Createur//FR\r\nCALSCALE:GREGORIAN\r\n";
    events.forEach((e, i) => { const d = e.date.replace(/-/g, ""), h0 = e.heure || 9, h1 = Math.min(23, h0 + Math.ceil(e.h || 1));
      o += `BEGIN:VEVENT\r\nUID:ac-${stamp}-${i}@atelier\r\nDTSTAMP:${stamp}\r\nDTSTART:${d}T${pad(h0)}0000\r\nDTEND:${d}T${pad(h1)}0000\r\nSUMMARY:${esc(e.titre || titre + " — " + e.label)}\r\nDESCRIPTION:${esc(e.desc || e.label)}\r\n${e.rrule ? "RRULE:" + e.rrule + "\r\n" : ""}BEGIN:VALARM\r\nACTION:DISPLAY\r\nTRIGGER:-PT1H\r\nDESCRIPTION:${esc(e.label)}\r\nEND:VALARM\r\nEND:VEVENT\r\n`; });
    return o + "END:VCALENDAR\r\n";
  }

  // ---------- entretien ----------
  function entretien(r) {
    const g = r.g || {}, t = N([g.titre, g.cat, g.mots].join(" ")), ext = !!(r.ext || g.ext), out = [], add = (quand, quoi, mois, rr) => out.push({ quand, quoi, mois, rrule: rr });
    if (ext && !r.metal) add("Chaque printemps", "Nettoyer (brosse + savon noir), poncer légèrement les zones grisées, 1 couche d'huile / saturateur / lasure.", 4, "FREQ=YEARLY");
    if (ext) add("Chaque automne", "Resserrer vis et boulons, vérifier qu'aucune pièce ne touche le sol humide, dégager feuilles et mousses.", 10, "FREQ=YEARLY");
    if (r.metal) add("Chaque année", "Inspecter la peinture : brosser les points de rouille, antirouille + retouche de laque.", 4, "FREQ=YEARLY");
    if (!ext && !r.metal && !/planche|bloc|cuisine|decoup/.test(t)) add("Tous les 2 ans", "Dépoussiérer, raviver à la cire ou à l'huile d'entretien ; resserrer les vis des tiroirs et charnières.", 9, "FREQ=YEARLY;INTERVAL=2");
    if (/planche|decouper|billot|ustensile|cuillere|bloc couteaux/.test(t)) add("Chaque mois", "Laver à l'eau tiède (jamais au lave-vaisselle), sécher debout, huile minérale alimentaire.", 0, "FREQ=MONTHLY");
    if (/poulailler|poule/.test(t)) { add("Chaque semaine", "Changer la litière du dortoir, nettoyer abreuvoir et mangeoire.", 0, "FREQ=WEEKLY"); add("Chaque trimestre", "Traitement anti-poux rouges (terre de diatomée sur perchoirs et recoins), vérifier le grillage.", 0, "FREQ=MONTHLY;INTERVAL=3"); }
    if (/sauna/.test(t)) add("Chaque saison", "Re-tendre les cerclages, vérifier le poêle et le conduit, aérer après chaque séance.", 10, "FREQ=MONTHLY;INTERVAL=3");
    if (/ruche/.test(t)) add("Chaque année (hiver)", "Gratter et passer les éléments vides au chalumeau (désinfection), contrôler toit et plancher.", 1, "FREQ=YEARLY");
    if (/escalier|garde.?corps|mezzanine|cabane|balancoire|portique|hamac|balancelle|lit superpose|lit escamotable/.test(t)) add("Chaque année", "Contrôle de sécurité : fixations, boulons, jeu, fissures, échardes ; remplacer toute pièce douteuse.", 3, "FREQ=YEARLY");
    if (/lit escamotable|verin/.test(t)) add("Chaque année", "Vérifier vérins / ressorts et fixations murales (le lit doit rester en équilibre à mi-course).", 3, "FREQ=YEARLY");
    if (/composteur|jardiniere|potager|bac|carre/.test(t)) add("Chaque fin d'hiver", "Vider, contrôler les planches au contact de la terre (pourriture), changer le géotextile si besoin.", 2, "FREQ=YEARLY");
    if (/pergola|abri|carport|serre|cabanon|toit/.test(t)) add("Chaque automne", "Nettoyer toiture et gouttières, vérifier l'étanchéité et les joints du polycarbonate / de la couverture.", 10, "FREQ=YEARLY");
    if (/led|lampe|luminaire|electronique/.test(t)) add("Chaque année", "Vérifier câbles, dominos et serre-câbles ; dépoussiérer les rubans et alimentations (chaleur).", 9, "FREQ=YEARLY");
    if (/resine|epoxy/.test(g.titre ? N(g.titre) : "") || g.resine) add("Selon l'usage", "Raviver au polish ; jamais de solvant ; éviter les plats très chauds.", 0, null);
    return out;
  }
  function prochaine(mois) { const d = new Date(); if (!mois) { d.setDate(d.getDate() + 7); return ymd(d); } let y = d.getFullYear(); if (d.getMonth() + 1 >= mois) y++; return `${y}-${pad(mois)}-01`; }

  // ---------- je recycle ----------
  const RECUP = [
    ["palettes", "Palettes", "palette palettes"], ["portes", "Vieilles portes / volets", "porte volet persienne"], ["meuble", "Vieux meuble / panneaux", "panneau caisson etagere boite"],
    ["chutes", "Chutes de bois / panneaux", "petit objet chute boite nichoir jouet dessous verre"], ["poutres", "Poutres / bois massif", "poutre massif billot banc table basse"],
    ["tubes", "Tubes et ferraille", "tube metal acier soudure"], ["pneus", "Pneus", "pneu"], ["verre", "Bouteilles en verre", "bouteille verre"], ["canettes", "Canettes / alu", "canette alu fonderie fonte"],
    ["touret", "Touret de câble", "touret bobine"], ["ibc", "Cuve IBC / bidons", "cuve ibc bidon recuperateur eau"], ["cagettes", "Cagettes / caisses", "cagette caisse"], ["branches", "Branches / bûches", "buche branche rondin tournage"],
  ];
  // ---------- avec mes chutes ----------
  function lireChutes(txt) { return String(txt || "").split(/[\n;]+/).map((l) => { const m = l.replace(/,/g, ".").match(/(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)(?:\s*\(?\s*[x×]?\s*(\d+)\s*\)?)?/); if (!m) return null; const v = [+m[1], +m[2], +m[3]].sort((a, b) => b - a); const cm = v[0] < 300 && /cm/.test(l); const k = cm ? 10 : 1; return { L: v[0] * k, l: v[1] * k, e: v[2] * k, n: m[4] ? +m[4] : 1 }; }).filter((x) => x && x.e >= 3 && x.l >= 20); }
  // rangement en étagères (shelf packing) des pièces dans les chutes d'épaisseur compatible
  function caser(parts, chutes) {
    const bins = []; chutes.forEach((c, ci) => { for (let i = 0; i < c.n; i++) bins.push({ ci, L: c.L, l: c.l, e: c.e, sh: [], used: 0 }); });
    const P = []; parts.forEach((p) => { for (let i = 0; i < p.q; i++) P.push({ nom: p.nom, L: Math.max(p.L, p.l), l: Math.min(p.L, p.l), e: p.e }); });
    P.sort((a, b) => b.L * b.l - a.L * a.l); const plan = [];
    for (const p of P) { let ok = false;
      for (const b of bins) { if (b.e < p.e || b.e > p.e + 8) continue; if (p.L > b.L + 0.1 || p.l > b.l + 0.1) { if (!(p.l <= b.L && p.L <= b.l)) continue; }
        // étagère existante
        for (const s of b.sh) { if (p.l <= s.h && s.x + p.L <= b.L) { plan.push({ nom: p.nom, ci: b.ci, L: p.L, l: p.l }); s.x += p.L + 3; ok = true; break; } if (p.L <= s.h && s.x + p.l <= b.L) { plan.push({ nom: p.nom, ci: b.ci, L: p.L, l: p.l }); s.x += p.l + 3; ok = true; break; } }
        if (ok) break;
        if (b.used + p.l <= b.l && p.L <= b.L) { b.sh.push({ h: p.l, x: p.L + 3 }); b.used += p.l + 3; plan.push({ nom: p.nom, ci: b.ci, L: p.L, l: p.l }); ok = true; break; }
        if (b.used + p.L <= b.l && p.l <= b.L) { b.sh.push({ h: p.L, x: p.l + 3 }); b.used += p.L + 3; plan.push({ nom: p.nom, ci: b.ci, L: p.L, l: p.l }); ok = true; break; } }
      if (!ok) return null; }
    return plan; }
  G.PLANNING = { lireChutes, caser, planifier, ics, entretien, prochaine, RECUP, fr, ymd };
})(window);
