(function () {
  "use strict";
  const APP_VERSION = "9.42";   // version affichée (même numéro que versionName dans android/app/build.gradle)
  window.APP_VERSION = APP_VERSION;
  { const v = document.getElementById("appVer"); if (v) v.textContent = "v" + APP_VERSION; }
  const PAL = window.PALETTE, COM = window.COMMERCE;
  const $ = (s, r) => (r || document).querySelector(s);
  const $app = $("#app");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const R = Math.round;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  };
  const AFF = () => store.get("ac_aff", {}); const appliqueAff = () => { const a = AFF(); document.documentElement.classList.toggle("nuit", !!a.nuit); document.documentElement.classList.toggle("grand", !!a.grand); document.documentElement.classList.toggle("gros", !!a.gros); }; appliqueAff();
  const favs = () => store.get("ac_fav", []), hist = () => store.get("ac_hist", []), keyOf = (c) => c.src + ":" + c.id;
  // ---------- notes perso et réglages mémorisés (par modèle / fiche) ----------
  const NOTES = () => store.get("ac_notes", {}), REGL = () => store.get("ac_reglages", {});
  const aNote = (k) => !!((NOTES()[k] || {}).t || (REGL()[k] || []).length);
  function memoReglage(k, p, nom, auto) {
    const R0 = REGL(), L = R0[k] || [], js = JSON.stringify(p), i = L.findIndex((x) => JSON.stringify(x.p) === js), d = new Date().toISOString();
    if (i >= 0) { const x = L.splice(i, 1)[0]; x.d = d; if (!auto && nom) x.nom = nom; L.unshift(x); }
    else L.unshift({ nom: nom || "", p: Object.assign({}, p), d, auto: !!auto });
    const garde = L.filter((x) => !x.auto).concat(L.filter((x) => x.auto).slice(0, 10)); R0[k] = L.filter((x) => garde.includes(x)).slice(0, 30); store.set("ac_reglages", R0);
  }
  function resumeP(p) { const D = (S.sel && S.sel.g && (S.sel.g.params || S.sel.g.champs)) || [];
    return D.filter((d) => p && p[d.id] != null && typeof p[d.id] !== "object").slice(0, 6).map((d) => { const v = d.options ? ((d.options.find((o) => String(o[0]) === String(p[d.id])) || [0, p[d.id]])[1]) : p[d.id]; let l = d.label.split(" (")[0]; if (l.length > 24) l = l.slice(0, 24).replace(/\s+\S*$/, "") + "…"; const u = d.options || d.type === "text" ? "" : d.unit != null ? d.unit : (S.sel.src === "com" || S.sel.src === "pal" ? "mm" : ""); return `${l} : ${String(v).split(" (")[0].slice(0, 28)}${u ? " " + u : ""}`; }).join(" · "); }
  function notesHTML(k, avecR) {
    const n = NOTES()[k] || {}, L = avecR ? REGL()[k] || [] : [], dt = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
    return `<div class="panel noprint" id="notesP"><h3 style="margin-top:0">Mes notes${avecR ? " et réglages" : ""}</h3><textarea id="noteT" rows="3" placeholder="Bois acheté chez…, astuce de montage, ce que je changerais la prochaine fois, cotes de ma pièce…">${esc(n.t || "")}</textarea><div class="muted" id="noteM">${n.d ? "Modifiée le " + dt(n.d) : "Enregistrée automatiquement sur l'appareil."}</div>`
      + (avecR ? `<div style="display:flex;gap:6px;margin-top:8px"><input id="regN" placeholder="Nom (ex. « version chambre Léa »)" style="flex:1"><button class="btn sec" id="regS">Mémoriser ces réglages</button></div>`
        + (L.length ? `<ul style="padding-left:0;margin:8px 0 0">${L.map((x, i) => `<li style="list-style:none;padding:6px 0;border-bottom:1px solid #eee"><b>${esc(x.nom || (x.auto ? "Auto" : "Réglages"))}</b> <span class="muted" style="font-size:12px">· ${dt(x.d)}</span><br><span class="muted" style="font-size:12px">${esc(resumeP(x.p))}</span><br><button class="btn sec" data-regr="${i}" style="padding:3px 10px">Rappeler</button> <button class="btn sec" data-regd="${i}" style="padding:3px 10px">Supprimer</button></li>`).join("")}</ul>` : `<p class="muted" style="margin:6px 0 0">Les réglages sont aussi gardés automatiquement à chaque PDF, projet enregistré ou mode atelier (10 derniers).</p>`) : "") + `</div>`;
  }
  function bindNotes(k, getP, rappel) {
    const t = $("#noteT"); if (!t) return;
    t.oninput = () => { clearTimeout(t._t); t._t = setTimeout(() => { const N = NOTES(), v = t.value.trim(); if (v) N[k] = { t: t.value, d: new Date().toISOString() }; else delete N[k]; store.set("ac_notes", N); const m = $("#noteM"); if (m) m.textContent = v ? "Enregistrée." : "Note effacée."; }, 500); };
    if ($("#regS")) $("#regS").onclick = () => { memoReglage(k, getP(), ($("#regN").value || "").trim() || "Réglages du " + new Date().toLocaleDateString("fr-FR"), false); const y = window.scrollY; rappel(null); window.scrollTo(0, y); };
    document.querySelectorAll("[data-regr]").forEach((b) => b.onclick = () => { const x = (REGL()[k] || [])[Number(b.dataset.regr)]; if (x) { rappel(Object.assign({}, x.p)); window.scrollTo(0, 0); } });
    document.querySelectorAll("[data-regd]").forEach((b) => b.onclick = () => { const R0 = REGL(), L = R0[k] || []; L.splice(Number(b.dataset.regd), 1); if (L.length) R0[k] = L; else delete R0[k]; store.set("ac_reglages", R0); const y = window.scrollY; rappel(null); window.scrollTo(0, y); });
  }
  const S = { view: "catalogue", filtre: "Tous", sel: null, params: {}, tsel: null, tdata: null,
    cr: { blob: null, url: null, desc: "", mats: [], infos: "", analyse: null, result: null, busy: "", err: "" }, projet: null };

  // ---------- catalogue unifié ----------
  const CAT = [];
  Object.keys(PAL.GEN).forEach((id) => CAT.push({ src: "pal", id, g: PAL.GEN[id], cat: PAL.GEN[id].cat, hay: "palette palettes " + PAL.GEN[id].titre + " " + PAL.GEN[id].resume + " " + PAL.GEN[id].cat }));
  Object.keys(COM.GEN).forEach((id) => { const g = COM.GEN[id]; CAT.push({ src: "com", id, g, cat: g.cat, hay: [g.titre, g.resume, g.cat, g.mots || "", hasP(g, "structure") ? "metal acier" : "", hasP(g, "bois") ? "bois " + (g.params.find((d) => d.id === "bois").options.map((o) => o[0]).join(" ")) : "", hasP(g, "panneau") ? "panneau contreplaque osb melamine" : "", (() => { try { return (g.etapes ? g.etapes(Object.fromEntries(g.params.map((d) => [d.id, d.def]))) : []).join(" "); } catch (e) { return ""; } })()].join(" ") }); });
  // liens de fiche qui désignent une autre fiche (et pas un modèle) : basculés dans « Voir aussi »
  (window.FICHES || []).forEach((f) => { const fi = new Set((window.FICHES || []).map((x) => x.id)), L = f.liens || []; const autres = L.filter((id) => !COM.GEN[id] && fi.has(id)); if (autres.length) f.voir = [...new Set((f.voir || []).concat(autres))]; f.liens = L.filter((id) => COM.GEN[id] || !fi.has(id)); });
  (window.FICHES || []).forEach((f) => CAT.push({ src: "fiche", id: f.id, g: f, cat: f.cat, hay: [f.titre, f.resume, f.cat, f.mots, (f.materiel || []).join(" "), (f.etapes || []).join(" ")].join(" ") }));
  (window.ELEC || []).forEach((e) => CAT.push({ src: "elec", id: e.id, g: e, cat: "Électronique", hay: ["electronique arduino esp32 programme code montage", e.titre, e.resume, e.carte].join(" ") }));
  if (window.ELEC) CAT.push({ src: "elec", id: "e_autonomie", g: { titre: "Vers l'autonomie : eau, énergie, nourriture (par où commencer)", resume: "Le chemin pas à pas : mesurer, récupérer l'eau de pluie, la pomper et arroser, produire et stocker l'électricité, cultiver et conserver. Avec les calculs, les meubles et les montages de l'appli." }, cat: "Autonomie", hay: "autonomie autonome autosuffisance eau pluie energie solaire batterie potager serre conservation guide debuter recuperation pompage arrosage" });
  if (window.ELEC && window.PROG) CAT.push({ src: "elec", id: "e_guide_prog", g: { titre: "Programmer les cartes (Arduino Nano, ESP32, ESP32-CAM, LoRa)", resume: "Faut-il un programmateur ? Logiciels et pilotes à installer (gratuits), câbles, coûts, réglages carte par carte, pas à pas et pannes courantes." }, cat: "Électronique", hay: "programmer programmation programmateur arduino ide esp32 esp32-cam mb ch340 cp2102 cp210x pilote driver televerser upload bootloader usbasp ftdi lora ttgo firebeetle ntfy logiciel" });
  if (window.ELEC) CAT.push({ src: "elec", id: "e_guide_carte", g: { titre: "Fabriquer ses cartes électroniques (plaque à pastilles, CMS, circuit imprimé)", resume: "Souder sa carte au lieu d'une plaque d'essai : plaque à pastilles, composants traversants ou CMS, outils, contrôle, puis faire fabriquer un vrai circuit imprimé (KiCad, fabricants en ligne)." }, cat: "Électronique", hay: "carte electronique pcb circuit imprime plaque pastilles bandes veroboard souder soudure cms smd traversant kicad jlcpcb fabriquer gerber" });
  if (window.ELEC) CAT.push({ src: "elec", id: "e_guide", g: { titre: "Programmer une carte Arduino / ESP32 (pas à pas)", resume: "Installer le logiciel gratuit, brancher la carte, ajouter les bibliothèques, téléverser un programme de l'appli." }, cat: "Électronique", hay: "programmer arduino esp32 ide televerser bibliotheque pilote ch340 debuter" });
  // distillerie : chaque eau-de-vie et chaque liqueur est trouvable par la recherche (ouvre l'onglet Distillerie réglé dessus)
  if (window.DISTIL) { CAT.push({ src: "distil", id: "tab:", g: { titre: "Distillerie : calculs, fermentation, étiquettes, carnet", resume: "Le module complet : taille de l'alambic, fruit ou liqueur, coupes, réduction, suivi de fermentation, étiquettes et carnet de distillation." }, cat: "Distillerie", hay: "distillerie alambic eau de vie liqueur calcul fermentation etiquette carnet coupes reduction" });
    DISTIL.EDV.forEach((f) => CAT.push({ src: "distil", id: "edv:" + f.id, g: { titre: f.edv + " — calcul de distillation", resume: f.nom + " : " + f.prep + ". " + f.conseil }, cat: "Distillerie", hay: ["distillation eau de vie alambic fermentation", f.nom, f.edv, f.prep, f.conseil].join(" ") }));
    DISTIL.LIQ.forEach((l) => CAT.push({ src: "distil", id: "liq:" + l.id, g: { titre: l.nom + " — recette et calcul", resume: l.ingr + " ; macération " + l.mac + "." }, cat: "Distillerie", hay: ["liqueur macération recette", l.nom, l.ingr, l.fam].join(" ") })); }
  if (window.CONFIG) [["elec", "Électricité", "Configurateur maison : installation électrique", "Décris tes pièces et tes appareils : circuits, disjoncteurs, différentiels, tableau, prises et points lumineux minimum (NF C 15-100 édition 2024), liste de matériel.", "configurateur maison logement installation electrique tableau electrique circuits disjoncteur differentiel interrupteur 30 ma type a type f prises eclairage nf c 15-100 consuel gtl etel rj45 irve borne recharge volets chauffage plaque section cable"],
    ["plomb", "Plomberie", "Configurateur maison : plomberie", "Nombre d'appareils, pression, tubes : débit, diamètres (DTU 60.11), nourrices, chauffe-eau, évacuations et liste de matériel.", "configurateur maison plomberie debit diametre per multicouche cuivre nourrice chauffe-eau ballon groupe de securite reducteur pression evacuation pvc dtu 60.11 simultaneite"],
    ["pompes", "Électrotechnique", "Configurateur : piscine, relevage, arrosage, surpresseur", "Pompes et moteurs de la maison : débit, hauteur, protection moteur, câble, coffret de filtration, poste de relevage, zones d'arrosage, réservoir de surpresseur.", "configurateur pompe moteur piscine filtration coffret projecteur 12 v relevage fosse eaux usees vannes arrosage automatique electrovanne programmateur surpresseur puits forage pressostat reservoir vessie disjoncteur-moteur contacteur"]]
    .forEach((x) => CAT.push({ src: "config", id: "config:" + x[0], g: { titre: x[2], resume: x[3] }, cat: x[1], hay: x[4] + " " + x[2] + " " + x[3] }));
  if (window.PRINT3D) CAT.push({ src: "stlview", id: "stlview", g: { titre: "Ouvrir mon fichier STL / 3MF (aperçu, cotes, filament)", resume: "Charge un modèle 3D téléchargé (Printables, Thingiverse…) ou fait par toi : vue 3D, dimensions, poids de filament estimé." }, cat: "Impression 3D", hay: "ouvrir fichier stl 3mf visionneuse apercu modele 3d impression telecharge thingiverse printables" });
  (window.PRINT3D ? PRINT3D.IT : []).forEach((it) => CAT.push({ src: "p3d", id: it.id, g: it, cat: "Impression 3D", hay: ["impression 3d imprimante stl imprimer filament", it.titre, it.resume, it.mots].join(" ") }));
  (window.CALCS || []).forEach((c) => CAT.push({ src: "calc", id: c.id, g: c, cat: "Calculs", hay: ["calcul calculateur", c.titre, c.resume, c.mots].join(" ") }));
  const T2 = window.TOUR2, MA = window.MACHINES;
  if (T2) T2.IT.forEach((it) => CAT.push({ src: "tour2", id: it.id, g: { titre: it.titre, resume: it.usage }, cat: "Tournage", hay: ["tournage tour", it.titre, it.usage, it.sous, it.bois].join(" ") }));
  const JD = window.JARDIN;
  if (JD) [["potager", "Créer son potager (guide débutant)", "Pas à pas : emplacement, sol sans bêcher, planches, rotation, semis, arrosage, paillage, protection naturelle, récolte et conservation."],
    ["calendrier", "Calendrier du potager + ce mois-ci", "Quand semer, planter et récolter " + JD.LEG.length + " légumes et aromatiques, selon ta région ; fiches de culture détaillées."],
    ["fruitiers", "Arbres et petits fruits : taille, récolte, soins", JD.ARB.length + " fruitiers : plantation, taille, pollinisation, traitements naturels, maladies."]]
    .forEach(([id, titre, resume]) => CAT.push({ src: "jardin", id, g: { titre, resume }, cat: "Jardinage", hay: "jardin jardinage potager legumes semis plantation recolte calendrier arbre fruitier taille verger " + titre + " " + resume + " " + (id === "fruitiers" ? JD.ARB.map((a) => a.nom + " " + a.maladies).join(" ") : JD.LEG.map((l) => l.nom).join(" ")) }));
  function hasP(g, id) { return !!(g.params && g.params.some((d) => d.id === id)); }
  const FAMS = ["Tous", "★ Favoris", "Récents", "Mes notes", "Déco", "Maison", "Rangement", "Jardin", "Jardinage", "Luminaires", "Électronique", "Van & tiny house", "Atelier", "Outils", "Techniques", "Calculs", "Impression 3D", "Enfants", "Animaux", "Petits objets", "Jeux", "Forge & fonte", "Recyclage", "Autonomie", "Entretien écolo", "Distillerie", "Palette", "Métal", "Résine", "Tournage"];
  const N = (x) => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  // recherche tolérante : pluriels, et 1 faute de frappe (2 pour les mots longs) — « comode », « biblioteque », « etagere »
  const HW = new Map();
  function lev(a, b, max) { if (Math.abs(a.length - b.length) > max) return max + 1; let prev = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const cur = [i]; let mn = i; for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); mn = Math.min(mn, cur[j]); } if (mn > max) return max + 1; prev = cur; } return prev[b.length]; }
  function matchQ(q, hay) {
    const H = N(hay), toks = N(q).split(/[^a-z0-9]+/).filter((t) => t.length > 1);
    return toks.every((t) => { if (H.includes(t) || (t.length > 3 && H.includes(t.replace(/(s|x|es)$/, ""))) || (t.length > 4 && H.includes(t.slice(0, -2)))) return true;
      if (t.length < 5) return false; let W = HW.get(H); if (!W) { W = [...new Set(H.split(/[^a-z0-9]+/).filter((w) => w.length >= 4))]; if (HW.size > 2000) HW.clear(); HW.set(H, W); } const mx = t.length >= 8 ? 2 : 1; return W.some((w) => lev(t, w.slice(0, t.length + mx), mx) <= mx || lev(t, w, mx) <= mx); });
  }
  function okFam(c, f) {
    if (f === "Tous") return true;
    if (f === "★ Favoris") return favs().includes(keyOf(c));
    if (f === "Récents") return hist().includes(keyOf(c));
    if (f === "Mes notes") return aNote(keyOf(c));
    if (f === "Distillerie" || c.src === "distil") return f === "Distillerie" && c.src === "distil";
    if (f === "Autonomie" && (c.src === "elec" || c.src === "calc") && c.g.auto) return true;
    if (f === "Entretien écolo" && c.src === "calc" && c.g.ent) return true;
    if (c.src === "fiche" || c.src === "jardin" || c.src === "tour2" || c.src === "calc" || c.src === "p3d" || c.src === "stlview" || c.src === "elec") return c.cat === f;
    if (f === "Palette") return c.src === "pal" || (hasP(c.g, "bois") && c.g.params.find((d) => d.id === "bois").options.some((o) => o[0] === "palette"));
    if (f === "Métal") return hasP(c.g, "structure") || c.cat === "Métal";
    if (f === "Résine") return !!c.g.resine;
    return c.cat === f;
  }
  function defaultsFor(c, f) { const o = {}; if (c.src === "com") { if (f === "Palette") o.bois = "palette"; if (f === "Métal") o.structure = "metal"; } return o; }
  function badges(c) {
    if (c.src === "pal") return "Bois de palette";
    if (c.src === "fiche") return "Fiche savoir-faire" + (c.g.niveau ? " · " + c.g.niveau : "");
    if (c.src === "jardin") return "Guide";
    if (c.src === "calc") return "Calculateur gratuit";
    if (c.src === "p3d") return "Fichier STL à imprimer · " + c.g.cat;
    if (c.src === "stlview") return "Outil · Impression 3D";
    if (c.src === "distil") return c.id === "tab:" ? "Module complet" : "Calcul et recette";
    if (c.src === "config") return "Outil de calcul";
    if (c.src === "elec") return c.id === "e_autonomie" ? "Guide · par où commencer" : c.id === "e_guide" || c.id === "e_guide_carte" || c.id === "e_guide_prog" ? "Guide · Électronique" : "Montage + programme · " + (c.g.niveau || "");
    if (c.src === "tour2") { const it = T2.IT.find((x) => x.id === c.id), a = MA && MA.load(); if (!a) return it.sous; const ck = T2.check(T2.calc(c.id, {}), a.tour); return it.sous + (ck.ok ? " · passe sur ton tour" : " · tour trop petit (taille par défaut)"); }
    const t = [];
    if (hasP(c.g, "bois")) t.push(c.g.params.find((d) => d.id === "bois").options.length + " bois au choix");
    if (hasP(c.g, "panneau")) t.push("panneaux");
    if (hasP(c.g, "structure")) t.push("option métal");
    if (c.g.resine) t.push("résine");
    return t.join(" · ");
  }

  // ---------- navigation ----------
  $("#tabs").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    S.view = b.dataset.v; S.sel = null; S.tsel = null; S.projet = null; S.persoEdit = null; S.fromStock = false; S.retourVue = null; render(); window.scrollTo(0, 0);
  });
  // ---------- bouton retour (téléphone) = bouton retour de l'appli ----------
  // chaque fiche / projet / fenêtre ouverte ajoute une étape dans l'historique ; le retour Android (ou du navigateur) la referme
  const NAV = { n: 0, sub: false, skip: 0, pile: [] }; // pile : fiches ouvertes par un lien depuis une autre fiche
  window.navPush = () => { NAV.n++; try { history.pushState({ ac: NAV.n }, ""); } catch (e) { /* rien */ } };
  window.navPop = () => { if (NAV.n > 0) { NAV.skip++; history.back(); } }; // une fenêtre déjà fermée par son bouton : on retire juste l'étape
  window.addEventListener("popstate", () => { NAV.n = Math.max(0, NAV.n - 1); if (NAV.skip > 0) { NAV.skip--; return; } navBack(); });
  function navBack() {
    const ovs = [...document.querySelectorAll("[data-ov]")]; if (ovs.length) { const o = ovs[ovs.length - 1]; if (o._close) o._close(); else o.remove(); return; }
    if (S.sel && NAV.pile.length) { S.sel = NAV.pile.pop(); S.params = {}; render(); window.scrollTo(0, 0); return; }
    if (S.sel) { S.sel = null; NAV.sub = false; render(); return; } if (S.projet) { S.projet = null; NAV.sub = false; render(); return; } if (S.persoEdit) { S.persoEdit = null; render(); return; }
    if (S.view !== "catalogue") { S.view = "catalogue"; render(); }
  }
  // bouton retour Android (module App de Capacitor) : on remonte d'un cran ; à l'accueil, 2 appuis pour quitter
  (function () {
    const AppP = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App; if (!AppP || !AppP.addListener) return;
    let dernier = 0;
    const toast = (t) => { let d = document.getElementById("toastRet"); if (!d) { d = document.createElement("div"); d.id = "toastRet"; d.style.cssText = "position:fixed;left:50%;bottom:80px;transform:translateX(-50%);background:#333;color:#fff;padding:9px 16px;border-radius:18px;font-size:15px;z-index:20000;pointer-events:none"; document.body.appendChild(d); } d.textContent = t; d.style.display = "block"; clearTimeout(d._t); d._t = setTimeout(() => { d.style.display = "none"; }, 2000); };
    AppP.addListener("backButton", () => {
      if (NAV.n > 0) { history.back(); return; }                        // fenêtre, fiche ou projet ouverts : même chemin que le retour du navigateur
      if (document.querySelector("[data-ov]")) { navBack(); return; }
      const accueil = S.view === "catalogue" && !S.sel && !S.projet && !S.persoEdit && (!S.filtre || S.filtre === "Tous") && !S.q;
      if (!accueil) { S.filtre = "Tous"; S.q = ""; goHome(); return; }
      if (Date.now() - dernier < 2000) { AppP.exitApp(); return; }
      dernier = Date.now(); toast("Appuie encore sur retour pour quitter");
    });
  })();
  // fenêtre plein écran : la rendre fermable par le retour du téléphone
  window.ovOpen = (ov, close) => { ov.setAttribute("data-ov", "1"); ov._close = () => { ov._close = null; close(); }; navPush(); };
  window.ovClose = (ov) => { if (ov && ov._close) { ov._close(); navPop(); } };
  // le bouton « ← » en haut à gauche passe par le même chemin
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest(".back"); if (b && NAV.n > 0 && NAV.sub) { e.preventDefault(); e.stopImmediatePropagation(); history.back(); } }, true);
  // ---------- accessibilité (TalkBack / clavier) ----------
  function a11y(root) {
    (root || document).querySelectorAll(".card:not([role]),.match:not([role])").forEach((c) => { c.setAttribute("role", "button"); c.tabIndex = 0; const t = c.querySelector("h4,b"); if (t) c.setAttribute("aria-label", t.textContent.trim()); c.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); c.click(); } }; c.querySelectorAll("svg").forEach((s) => s.setAttribute("aria-hidden", "true")); });
    (root || document).querySelectorAll("svg.iso:not([role]),.views svg:not([role])").forEach((s) => { if (s.closest(".card,.match")) return; s.setAttribute("role", "img"); s.setAttribute("aria-label", "Dessin du modèle"); });
    (root || document).querySelectorAll("img:not([alt])").forEach((i) => i.setAttribute("alt", "Photo"));
    (root || document).querySelectorAll("#msg:not([aria-live]),#cmsg:not([aria-live]),#mat_msg:not([aria-live])").forEach((m) => m.setAttribute("aria-live", "polite"));
    const L = { mat_fm: "Texte plus petit", mat_fp: "Texte plus grand", fav: "Ajouter ou retirer des favoris" }; Object.keys(L).forEach((id) => { const b = document.getElementById(id); if (b && !b.getAttribute("aria-label")) b.setAttribute("aria-label", L[id]); });
    (root || document).querySelectorAll("[data-phdel]:not([aria-label])").forEach((b) => b.setAttribute("aria-label", "Supprimer la photo"));
    (root || document).querySelectorAll("input:not([aria-label]),select:not([aria-label]),textarea:not([aria-label])").forEach((i) => { if (i.id && document.querySelector(`label[for="${i.id}"]`)) return; if (i.closest("label")) return; const prev = i.previousElementSibling; const t = (prev && /LABEL|H4|SPAN/.test(prev.tagName) ? prev.textContent : i.placeholder || i.dataset.p || i.dataset.s || "").trim(); if (t) i.setAttribute("aria-label", t.slice(0, 80)); });
  }
  new MutationObserver(() => { clearTimeout(a11y._t); a11y._t = setTimeout(() => a11y(), 60); }).observe(document.body, { childList: true, subtree: true });
  const majReseau = () => { let b = document.getElementById("horsligne"); if (navigator.onLine === false) { if (!b) { b = document.createElement("div"); b.id = "horsligne"; b.style.cssText = "position:fixed;top:6px;right:8px;z-index:50;background:#5a3a1a;color:#fff;font-size:12px;padding:3px 8px;border-radius:10px;opacity:.9"; b.textContent = "Hors ligne : tout marche sauf l'IA"; document.body.appendChild(b); } } else if (b) b.remove(); };
  window.addEventListener("online", majReseau); window.addEventListener("offline", majReseau); setTimeout(majReseau, 500);
  function render() {
    if (S.retourVue && !S.sel && !S.projet) { if (S.view === "catalogue") S.view = S.retourVue; S.retourVue = null; }   // fiche ouverte depuis le configurateur : le retour y ramène
    { const sub = !!(S.sel || S.projet); if (sub && !NAV.sub) navPush(); NAV.sub = sub; if (!S.sel) NAV.pile.length = 0; }
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.v === S.view));
    ({ catalogue: S.sel ? renderDetail : renderCatalogue, stock: renderStock, creer: renderCreer, projets: renderProjets, guides: renderGuides, reglages: renderReglages, ble: renderBle, distillerie: renderDistillerie, outillage: renderOutillage, apropos: renderAPropos, donner: renderDonner, appareils: renderAppareils, donnees: renderDonnees, partage: renderPartage, config: renderConfig })[S.view]();
    menuRender();
  }

  // ---------- catalogue ----------
  async function loadT() {
    if (S.tdata) return S.tdata;
    try { S.tdata = window.__TOURNAGE || await (await fetch("tournage.json")).json(); } catch (e) { S.tdata = []; }
    return S.tdata;
  }
  // dictée vocale (si le navigateur la propose ; absente de certaines WebView Android)
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const micBtn = (id) => SR ? `<button class="btn sec noprint" data-mic="${id}" title="Dicter" style="padding:4px 10px;margin:4px 0">🎤 Dicter</button>` : "";
  function bindMic(cb) { document.querySelectorAll("[data-mic]").forEach((b) => b.onclick = (ev) => { ev.preventDefault(); const t = document.getElementById(b.dataset.mic); if (!t || !SR) return; const r = new SR(); r.lang = "fr-FR"; r.interimResults = false; b.textContent = "… parle"; r.onresult = (e) => { const x = e.results[0][0].transcript; t.value = (t.value ? t.value + " " : "") + x; t.dispatchEvent(new Event("input")); }; r.onend = () => { b.textContent = "🎤 Dicter"; if (cb) cb(); }; r.onerror = () => { b.textContent = "🎤 Dicter"; }; try { r.start(); } catch (e) { b.textContent = "🎤 Dicter"; } }); }
  async function renderCatalogue() {
    let h = `<h2>Catalogue</h2><input class="search" id="q" type="search" placeholder="Rechercher : banc, étagère… ou « table 120x60 chêne pieds métal »" value="${esc(S.q || "")}">${micBtn("q")}`;
    { const a = MA && MA.load(); h += `<p class="muted noprint" style="margin:6px 0">${a ? `<label style="font-size:14px"><input type="checkbox" id="faisable" ${S.faisable ? "checked" : ""}> Seulement ce que je peux faire avec mon atelier</label> · ` : ""}<label style="font-size:14px"><input type="checkbox" id="fwe" ${S.fwe ? "checked" : ""}> Faisable en un week-end</label> · <a href="#" id="matl">Mon atelier${a ? ` (${a.have.length} machines, tour Ø ${2 * a.tour.hp} × ${a.tour.ep})` : " : indique tes machines et ton tour"}</a></p>`; }
    h += filtresHTML("f", store.get("ac_filtres", {}), "Ordre : par défaut");
    h += `<button class="catbtn noprint" id="catBtn">Rubrique : <b id="catLab">${esc(catLab())}</b><span>☰ Changer</span></button>${(S.cmp || []).length ? `<div class="note noprint">Comparateur : ${S.cmp.length} modèle(s) · <a href="#" id="cmpGo2">Comparer</a> · <a href="#" id="cmpClr">Vider</a></div>` : ""}<div id="asst"></div><p class="muted" id="cnt"></p><div class="grid" id="g"></div>`;
    if (!store.get("ac_apropos_vu", 0)) h = `<div class="note noprint" id="apNote">Première visite ? <a href="#" id="apGo">Lire le mode d'emploi</a> (2 min) · <a href="#" id="apNon">masquer</a></div>` + h;
    $app.innerHTML = h;
    if ($("#apGo")) { $("#apGo").onclick = (e) => { e.preventDefault(); goHome(null, "apropos"); }; $("#apNon").onclick = (e) => { e.preventDefault(); store.set("ac_apropos_vu", 1); $("#apNote").remove(); }; }
    $("#catBtn").onclick = () => { menuRender(); menuOpen(true); };
    $("#q").oninput = (e) => { S.q = e.target.value; $("#catLab").textContent = catLab(); clearTimeout(tRech); tRech = setTimeout(fillGrid, 220); };
    $("#q").onkeydown = (e) => { if (e.key === "Enter") { clearTimeout(tRech); fillGrid(); e.target.blur(); } }; bindMic(); sigGrille = null;
    if ($("#faisable")) $("#faisable").onchange = (e) => { S.faisable = e.target.checked; fillGrid(); };
    if ($("#cmpGo2")) { $("#cmpGo2").onclick = (e) => { e.preventDefault(); comparer(); }; $("#cmpClr").onclick = (e) => { e.preventDefault(); S.cmp = []; renderCatalogue(); }; }
    $("#fwe").onchange = (e) => { S.fwe = e.target.checked; fillGrid(); };
    ["fac", "bud", "tri"].forEach((k) => { $("#f" + k).onchange = (e) => { store.set("ac_filtres", Object.assign(store.get("ac_filtres", {}), { [k]: e.target.value })); fillGrid(); }; });
    $("#matl").onclick = (e) => { e.preventDefault(); S.view = "reglages"; S.sel = null; render(); setTimeout(() => { const x = $("#atelier"); if (x) x.scrollIntoView(); }, 50); };
    await loadT(); fillGrid();
  }
  const thumbs = {}, faisC = new Map();
  function faisable(c) {
    const a = MA && MA.load(); if (!a) return true; if (c.src === "fiche" || c.src === "jardin" || c.src === "calc" || c.src === "stlview" || c.src === "elec" || c.src === "distil" || c.src === "config") return true; if (c.src === "p3d") return a.have.includes("imprimante3d");
    const key = c.src + c.id + "|" + a.have.join(",") + JSON.stringify(a.tour); if (faisC.has(key)) return faisC.get(key);
    let ok = true; try { if (c.src === "tour2") ok = T2.check(T2.calc(c.id, {}), a.tour).ok && a.have.includes("tour"); else { const r = c.src === "pal" ? PAL.calc(c.id, {}) : COM.calc(c.id, {}); r.g = r.g || c.g; ok = MA.etat(MA.besoins(r)).bloquant.length === 0; } } catch (e) {}
    faisC.set(key, ok); return ok;
  }
  let tRech = null, sigGrille = null, jobGrille = 0;
  function fillGrid() {
    const g = $("#g"); if (!g) return;
    const q0 = (S.q || "").trim(), q = q0.length < 2 ? "" : q0; let n = 0; const L = [];   // une seule lettre ne trie rien : on ne redessine pas
    const sig = [q, S.filtre, JSON.stringify(store.get("ac_filtres", {})), !!S.faisable, !!S.fwe, !!S.fdeb].join("|");
    if (sig === sigGrille && g.childElementCount) return; sigGrille = sig;
    // assistant : requête avec cotes / matières / plusieurs mots -> classement intelligent + réglages
    let AS = null; const as = $("#asst");
    if (q && window.ASSIST) { const a = ASSIST.analyse(q), riche = Object.keys(a.dims).length || Object.keys(a.counts).length || a.bois || a.metal || a.panneau || ASSIST.tokens(q).filter((w) => w[0] !== "~").length > 1;
      if (riche) { const rk = ASSIST.rank(q, CAT, 30, T2); AS = new Set(rk.map((x) => x.i)); const top = rk.filter((x) => x.c.src !== "fiche" && x.c.src !== "calc").slice(0, 3).map((x) => Object.assign(x, { pr: ASSIST.params(x.c, a, T2) })).filter((x) => x.pr.applied.length);
        if (as) { as.innerHTML = top.length ? `<div class="note noprint"><b>Assistant :</b> ${esc(ASSIST.compris(a).join(" · "))}${top.map((x, j) => `<div class="btns" style="margin:4px 0"><button class="btn sec" data-ar="${j}">${esc(x.c.g.titre)} — ${esc(x.pr.applied.join(", "))}</button></div>${x.pr.horsLimites.length ? `<span class="ko" style="font-size:12px">ajusté : ${esc(x.pr.horsLimites.join(" ; "))}</span>` : ""}`).join("")}</div>` : ""; as.querySelectorAll("[data-ar]").forEach((b) => b.onclick = () => { const x = top[Number(b.dataset.ar)]; S.sel = x.c; S.params = Object.assign({}, x.pr.params); render(); window.scrollTo(0, 0); }); } } else if (as) as.innerHTML = ""; } else if (as) as.innerHTML = "";
    if (AS) CAT.forEach((c, i) => { if (!AS.has(i) && matchQ(q, c.hay)) AS.add(i); });
    // recherche simple : d'abord les titres qui contiennent le mot exact, puis les descriptions, puis les mots proches (fautes de frappe)
    const sc = (c) => { const tk = N(q).split(/[^a-z0-9]+/).filter((t) => t.length > 1), T = N(c.g.titre), Hh = N(c.hay); return tk.every((t) => T.includes(t)) ? 0 : tk.every((t) => Hh.includes(t)) ? 1 : 2; };
    // avec l'assistant aussi, les titres qui contiennent tous les mots cherchés passent devant (ordre de l'assistant gardé à égalité)
    const ordre = AS ? [...AS].map((i, k) => [CAT[i], i, sc(CAT[i]), k]).sort((x, y) => x[2] - y[2] || x[3] - y[3]).map((x) => [x[0], x[1]]) : q ? CAT.map((c, i) => [c, i]).sort((x, y) => sc(x[0]) - sc(y[0]) || x[1] - y[1]) : !q && S.filtre === "Récents" ? hist().map((k2) => CAT.findIndex((c) => keyOf(c) === k2)).filter((i) => i >= 0).map((i) => [CAT[i], i]) : CAT.map((c, i) => [c, i]);
    const FC = store.get("ac_filtres", {}), filtreFC = Number(FC.fac) > 0 || Number(FC.bud) > 0, differe = !filtreFC && !FC.tri;   // sans tri ni filtre : étoiles et prix calculés juste après l'affichage
    trie(ordre, FC.tri, (x) => noteCat(x[0])).forEach(([c, i]) => {
      if (c.src === "distil" && !q && S.filtre !== "Distillerie") return;
      if (filtreFC && !garde(noteCat(c), FC)) return;
      if ((!q && !okFam(c, S.filtre)) || (q && !AS && !matchQ(q, c.hay))) return;
      const dk = c.src + c.id + S.filtre;
      const COLS = { "Forge & fonte": "#9c3d12", Recyclage: "#3e7d4a", Outils: "#5a5f6b", Autonomie: "#c98a12", "Entretien écolo": "#2f8a7a", Distillerie: "#7a3e2a", Jardinage: "#4e8a3a", Techniques: "#3b5b8c", Luminaires: "#b8860b", Calculs: "#7a3e8c", "Électronique": "#2c6e8f", "Van & tiny house": "#6b4f2a", "Métal": "#555" };
      if (S.faisable && !faisable(c)) return;
      if (S.fdeb || S.fwe) { if (c.src !== "com" && c.src !== "pal") return; const e = estimeCat(c); if (!e || (S.fdeb && e.d > 1) || (S.fwe && e.h > 16)) return; }
      n++; L.push([c, i, dk, COLS]);
    });
    const carte = ([c, i, dk, COLS]) => {
      if (c === null) { const p = S.tdata[i]; return `<div class="card" data-t="${i}"><div class="tplan" style="pointer-events:none">${p.svg.replace(/<svg /, '<svg style="height:100px" ')}</div><div class="cat">Tournage · ${esc(p.cat)}</div><h4>${esc(p.titre)}</h4><p>${esc(p.usage)}</p></div>`; }
      if (!thumbs[dk] && c.src === "tour2") thumbs[dk] = `<div class="tplan" style="pointer-events:none">${T2.draw(T2.calc(c.id, {})).replace(/<svg /, '<svg style="height:120px" ')}</div>`;
      if (!thumbs[dk] && c.src === "fiche") { const lk = (c.g.liens || []).find((id) => COM.GEN[id]); thumbs[dk] = c.g.ill ? PAL.rendu(c.g.ill, 260, 140) : lk ? PAL.rendu(COM.calc(lk, {}).boxes, 260, 140) : null; }
      if (!thumbs[dk] && c.src === "p3d") thumbs[dk] = PRINT3D.apercu(PRINT3D.calc(c.id, {}), 260, 140);
      if (!thumbs[dk] && (c.src === "fiche" || c.src === "jardin" || c.src === "calc" || c.src === "stlview" || c.src === "elec" || c.src === "distil" || c.src === "config")) thumbs[dk] = `<div class="ficon" style="background:${COLS[c.cat] || "#8a6a3a"}">${esc(c.cat)}</div>`;
      if (!thumbs[dk]) { const r = c.src === "pal" ? PAL.calc(c.id, {}) : COM.calc(c.id, defaultsFor(c, S.filtre)); thumbs[dk] = PAL.rendu(r.boxes, 260, 140); }
      return `<div class="card" data-i="${i}">${thumbs[dk]}<div class="cat">${esc(c.cat)} · ${esc(badges(c))}${aNote(keyOf(c)) ? ' · <b style="color:#7a4a12">ma note</b>' : ""}</div><h4>${esc(c.g.titre)}</h4>${differe ? `<div class="fc" data-nk="${i}"></div>` : noteHTML(noteCat(c))}<p>${esc(c.g.resume)}</p></div>`;
    };
    if ((q || S.filtre === "Tous" || S.filtre === "Tournage") && !S.fdeb && !S.fwe && !filtreFC && !(S.faisable && MA && MA.load() && !MA.has("tour"))) (S.tdata || []).forEach((p, i) => {
      if (q && !matchQ(q, "tournage tour " + p.titre + " " + p.usage + " " + p.cat + " " + (p.etapes || []).join(" "))) return;
      n++; L.push([null, i]);
    });
    // 48 cartes tout de suite, la suite quand on approche du bas de la page (ou bouton « Afficher la suite »)
    const PAQ = 48, tok = ++jobGrille; let k = 0;
    const obs = "IntersectionObserver" in window ? new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) paquet(); }, { rootMargin: "900px 0px" }) : null;
    function paquet() {
      if (tok !== jobGrille || k >= L.length) return; const h = L.slice(k, k + PAQ).map(carte).join(""); k += PAQ;
      const s0 = g.querySelector(".suite"); if (s0) s0.remove(); if (obs) obs.disconnect();
      g.insertAdjacentHTML("beforeend", h + (k < L.length ? `<div class="suite noprint" style="grid-column:1/-1;text-align:center;padding:10px"><button class="btn sec">Afficher la suite (${L.length - k})</button></div>` : ""));
      const s1 = g.querySelector(".suite"); if (s1) { s1.querySelector("button").onclick = paquet; if (obs) obs.observe(s1); }
      if (differe) notesDifferees(g);
    }
    window.catTout = () => { while (tok === jobGrille && k < L.length) paquet(); };   // tout afficher (impression, tests)
    g.innerHTML = L.length ? "" : `<p class="muted">Rien trouvé. Essaie un autre mot, ou décris ton idée dans l'onglet <b>Créer</b>.</p>`; paquet();
    $("#cnt").textContent = n + " modèle(s)" + (q && S.filtre !== "Tous" ? " — la recherche porte sur tout le catalogue" : "");
    g.onclick = (ev) => { const c = ev.target.closest("[data-i],[data-t]"); if (!c || !g.contains(c)) return;
      if (c.dataset.i != null) { const it = CAT[Number(c.dataset.i)]; S.sel = it; S.params = defaultsFor(it, S.filtre); } else S.sel = { src: "tour", i: Number(c.dataset.t) };
      render(); window.scrollTo(0, 0); };
  }

  function calcSel() { return S.sel.src === "pal" ? PAL.calc(S.sel.id, S.params) : COM.calc(S.sel.id, S.params); }

  // une option qui ne change rien avec les réglages actuels est masquée (ex. « bois » quand tout est en panneau)
  const sigCache = new Map();
  function sansEffet(g, p, d) {
    if (d.type !== "select" || d.id === "charge" || d.showIf || !S.sel || S.sel.src !== "com") return false;
    const key = S.sel.id + "|" + d.id + "|" + JSON.stringify(p); if (sigCache.has(key)) return sigCache.get(key);
    const sig = (r) => JSON.stringify([r.parts.map((q) => [q.nom, q.q, q.L, q.l, q.e, q.stock]), r.achats, r.quinc, r.g.plan2d ? r.g.plan2d(r.p).svg.length : 0, r.etapes]);
    let res = false; try { const sg = new Set(d.options.map((o) => sig(COM.calc(S.sel.id, Object.assign({}, p, { [d.id]: o[0] }))))); res = sg.size === 1; } catch (e) {}
    sigCache.set(key, res); return res;
  }
  function paramsHTML(g, p) {
    const hidden = g.params.filter((d) => sansEffet(g, p, d));
    return g.params.filter((d) => (!d.showIf || p[d.showIf[0]] === d.showIf[1]) && !hidden.includes(d)).map((d) => {
      if (d.type === "select") { const opts = d.options.slice(); if (d.id === "bois" && COM.BOIS.stock) opts.unshift(["stock", COM.BOIS.stock.label]); if (d.id === "panneau" && COM.PANS.STK) opts.unshift(["STK", COM.PANS.STK]);
        return `<div class="param"><label>${esc(d.label)}</label><select data-s="${d.id}">${opts.map((o) => `<option value="${o[0]}" ${p[d.id] === o[0] ? "selected" : ""}>${esc(o[1])}</option>`).join("")}</select></div>`; }
      if (d.type === "text") return `<div class="param"><label>${esc(d.label)}</label><input type="text" data-t="${d.id}" value="${esc(p[d.id])}" style="width:100%;padding:8px;border:1px solid var(--bord);border-radius:6px;font-size:15px"></div>`;
      const st = d.step || 10;
      return `<div class="param"><label>${esc(d.label)}${d.unit === "" ? "" : " (mm)"}</label><div class="row"><input type="range" min="${d.min}" max="${d.max}" step="${st}" value="${p[d.id]}" data-p="${d.id}"><input type="number" inputmode="numeric" min="${d.min}" max="${d.max}" step="${st}" value="${p[d.id]}" data-n="${d.id}"></div></div>`;
    }).join("");
  }

  // facteur « mon rythme » : temps réel / temps estimé sur les projets terminés avec un carnet
  function majRythme(list) { const rs = []; (list || store.get("ac_projets", [])).forEach((p) => { if (p.statut !== "fini" || !(p.journal || []).length || !(p.src === "com" || p.src === "pal")) return; try { const r0 = p.src === "pal" ? PAL.calc(p.id, p.params) : COM.calc(p.id, p.params); r0.g = r0.g || COM.GEN[p.id]; const e = estime(r0, true), tot = p.journal.reduce((a, x) => a + (Number(x.h) || 0), 0); if (e && tot > 0) rs.push(tot / e.h); } catch (e) { /* rien */ } });
    store.set("ac_rythme", rs.length ? { f: Math.min(3, Math.max(0.4, rs.reduce((a, b) => a + b, 0) / rs.length)), n: rs.length } : null); estC.clear(); }
  // estimation du temps de fabrication et du niveau (hors séchage)
  function estime(r, brut) {
    try { const g = r.g || {}, parts = r.parts || [], nb = parts.reduce((a, p) => a + p.q, 0), tilts = (r.boxes || []).some((b) => b.tilt), bs = MA ? MA.besoins(Object.assign({ g }, r)) : [], ids = new Set(bs.filter((b) => !b.opt).flatMap((b) => b.ids));
      const surf = parts.reduce((a, x) => a + x.q * 2 * (x.L * x.l) / 1e6, 0), lanes = Object.values(r.p1 || {}).reduce((a, L) => a + L.reduce((x, bar) => x + (bar.segs || []).reduce((y, sg) => y + Math.max(0, (sg.lanes || []).length - 1), 0), 0), 0);
      let h = 1.5 + nb * 0.18 + lanes * 0.15 + surf * 0.3 + (r.metal ? nb * 0.2 : 0) + (tilts ? 1 : 0) + (r.p && r.p.fixation === "tenon" ? nb * 0.25 : r.p && r.p.fixation === "tourillons" ? nb * 0.08 : 0) + (g.resine ? 2 : 0);
      let d = 1; if (r.metal || ids.has("poste_souder")) d++; if (tilts) d++; if (["defonceuse", "tour", "scie_table", "degauchisseuse", "raboteuse"].some((m) => ids.has(m))) d++; if (r.p && r.p.fixation === "tenon") d++; if (nb > 60) d++; if (/escalier|mezzanine|cabane|abri|carport|pergola|charpente|lit escamotable|sauna/i.test(g.titre || "")) d++;
      const ry = !brut && store.get("ac_rythme", null); if (ry && ry.f) h *= ry.f;
      const niv = d <= 1 ? "Débutant" : d <= 2 ? "Intermédiaire" : "Confirmé", hh = Math.max(1, Math.round(h * 2) / 2);
      return { adj: !!(ry && ry.f), h: hh, niv, d, txt: hh < 8 ? `≈ ${String(hh).replace(".", ",")} h` : hh <= 16 ? `≈ ${Math.round(hh)} h (un week-end)` : `≈ ${Math.round(hh / 7)} jours de travail` };
    } catch (e) { return null; } }
  const estC = new Map();
  function comparer() {
    const L = (S.cmp || []).map((x) => { const c = CAT.find((y) => y.src === x.src && y.id === x.id); if (!c) return null; const r = x.src === "pal" ? PAL.calc(x.id, x.params) : COM.calc(x.id, x.params); r.g = r.g || c.g; const bs = MA ? MA.besoins(r).filter((b) => !b.opt) : [], nm = (i) => (MA && MA.M[i] ? MA.M[i].nom : i); return { c, r, e: estime(r), mach: bs.map((b) => b.ids.map(nm).join(" ou ")), etat: MA && MA.load() ? MA.etat(MA.besoins(r)) : null }; }).filter(Boolean);
    if (!L.length) return;
    const row = (lab, f) => `<tr><th style="text-align:left">${lab}</th>${L.map((x) => `<td>${f(x)}</td>`).join("")}</tr>`;
    const best = (vals, low) => { const v = vals.filter((q) => q != null); return low ? Math.min(...v) : Math.max(...v); }, bud = L.map((x) => x.r.budget || null), hrs = L.map((x) => (x.e ? x.e.h : null)), bb = (r) => `${R(r.bb.x1 - r.bb.x0)} × ${R(r.bb.y1 - r.bb.y0)} × ${R(r.bb.z1 - r.bb.z0)}`;
    const ov = document.createElement("div"); ov.id = "cmp_ov"; ov.style.cssText = "position:fixed;inset:0;background:#fffdf8;z-index:999;overflow:auto;padding:14px";
    ov.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:19px">Comparateur</b><button class="btn" id="cmpX">Fermer</button></div><div class="tw"><table><tr><th></th>${L.map((x) => `<th>${PAL.rendu(x.r.boxes, 200, 140)}<br>${esc(x.c.g.titre)}</th>`).join("")}</tr>
      ${row("Dimensions (mm)", (x) => bb(x.r))}${row("Budget matériaux", (x) => (x.r.budget ? `<b class="${x.r.budget === best(bud, true) ? "ok" : ""}">≈ ${x.r.budget} €</b>` : "—"))}${row("Temps", (x) => (x.e ? `<b class="${x.e.h === best(hrs, true) ? "ok" : ""}">${esc(x.e.txt)}</b>` : "—"))}${row("Niveau", (x) => (x.e ? esc(x.e.niv) : "—"))}
      ${row("Pièces", (x) => x.r.parts.reduce((a, p) => a + p.q, 0))}${row("Machines", (x) => esc(x.mach.join(" ; ") || "—"))}${L[0].etat ? row("Avec mon atelier", (x) => (x.etat.bloquant.length ? `<span class="ko">Manque : ${esc(x.etat.bloquant.map((b) => b.ids.map((i) => (MA.M[i] ? MA.M[i].nom : i)).join(" ou ")).join(" ; "))}</span>` : '<span class="ok">Tout est là</span>')) : ""}
      ${row("Matériaux", (x) => esc(x.r.achats.map((a) => a[0]).join(" ; ")))}</table></div><div class="btns">${L.map((x, i) => `<button class="btn sec" data-co="${i}">Ouvrir : ${esc(x.c.g.titre.split(" (")[0])}</button>`).join("")}</div>`;
    document.body.appendChild(ov); ovOpen(ov, () => ov.remove()); $("#cmpX").onclick = () => ovClose(ov);
    ov.querySelectorAll("[data-co]").forEach((b) => b.onclick = () => { const x = L[Number(b.dataset.co)], c = S.cmp[Number(b.dataset.co)]; ovClose(ov); S.view = "catalogue"; S.sel = x.c; S.params = Object.assign({}, c.params); render(); window.scrollTo(0, 0); });
  }
  // ---------- facilité (5 ★ = très facile … 1 ★ = pour confirmés) et coût estimé : cartes, tri, filtres, Mes projets ----------
  const ETOILES = (n) => n ? `<span class="etoiles" role="img" aria-label="Facilité ${n} sur 5" title="Facilité ${n} sur 5">${"★".repeat(n)}<span class="et0">${"★".repeat(5 - n)}</span></span>` : "";
  const NIVF = [[/tr[eè]s facile/i, 5], [/d[ée]butant|facile|simple/i, 4], [/interm|moyen/i, 3], [/confirm|difficile/i, 2], [/avanc|expert/i, 1]];
  function etoilesDe(niv) { const t = String(niv || ""); for (const [re, n] of NIVF) if (re.test(t)) return Math.max(1, n - (/230\s*V/i.test(t) ? 1 : 0)); return null; }
  // durée d'une fiche (« 30 min », « 1 à 2 h », « 1/2 journée », « 2 à 3 jours ») → heures ; une fiche débutant de 2 h maxi vaut 5 ★
  function heuresDe(t) {
    let s0 = String(t || "").toLowerCase().replace(/,/g, ".").replace(/1\/2|demi-?/g, "0.5 ").replace(/(\d+)\s*h\s*(\d{2})\b/g, (m, a, b) => String(Number(a) + Number(b) / 60) + " h"); if (!s0.trim()) return null;
    const nb = (s0.match(/\d+(?:\.\d+)?/g) || []).map(Number), mx = nb.length ? Math.max(...nb) : 1;
    return /semaine/.test(s0) ? mx * 40 : /week-end/.test(s0) ? 16 : /jour/.test(s0) ? mx * 8 : /\d\s*h\b|heure/.test(s0) ? mx : /min/.test(s0) ? mx / 60 : null;
  }
  const etoilesFiche = (f) => { const n = etoilesDe(f.niveau), hh = heuresDe(f.temps); return n === 4 && hh != null && hh <= 2 ? 5 : n; };
  // « 5–25 € » → 15 ; « ≈ 10 € (molette) » → 10 ; « 3 000–15 000 € » → 9 000 ; « gratuit » → 0 ; « selon matériel » → inconnu
  function prixDe(t) {
    if (t == null || t === "") return null; if (typeof t === "number") return isFinite(t) ? t : null;
    const s0 = String(t).toLowerCase().replace(/(\d)[\s\u00a0\u202f]+(?=\d{3}(?!\d))/g, "$1");
    if (/gratuit/.test(s0)) return 0; if (/centime/.test(s0) && !/\d/.test(s0)) return 0.1;
    const m = s0.match(/(\d+(?:[.,]\d+)?)\s*(?:[–—-]|à)\s*(\d+(?:[.,]\d+)?)\s*€|(\d+(?:[.,]\d+)?)\s*€/); if (!m) return null;
    const v = (x) => parseFloat(x.replace(",", ".")); return m[3] != null ? v(m[3]) : (v(m[1]) + v(m[2])) / 2;
  }
  const coutTxt = (v) => v == null ? "" : v === 0 ? "≈ 0 €" : v < 1 ? "< 1 €" : "≈ " + Math.round(v).toLocaleString("fr-FR") + " €";
  function noteModele(r) {
    const e = estime(r), g = r.g || {}; let v = r.cp ? 0 : r.budget || 0;
    if (g.resine && typeof g.volume === "function") { const vol = Number(g.volume(r.p)) || 0; v += (/^l$/i.test(g.unite || "") ? vol : vol / 1000) * 35; }   // résine époxy ≈ 35 €/L
    const f = !e ? null : e.d <= 1 ? (e.h <= 6 ? 5 : 4) : e.d === 2 ? 3 : e.d === 3 ? 2 : 1;
    return { f, cout: Math.round(v), txt: r.cp ? "palettes de récup" : coutTxt(v) };
  }
  const notesC = new Map(), boisTour = (r) => r && r.eb && r.eb.vol ? r.eb.vol / 1e9 * 2500 : null;   // ébauche de tournage achetée ≈ 2 500 €/m³
  function noteCat(c) {
    const k = c.src + ":" + c.id; if (notesC.has(k)) return notesC.get(k); let n = null;
    try {
      if (c.src === "com" || c.src === "pal") { const r = c.src === "pal" ? PAL.calc(c.id, {}) : COM.calc(c.id, {}); r.g = r.g || c.g; n = noteModele(r); }
      else if (c.src === "fiche") { const f = etoilesFiche(c.g), v = prixDe(c.g.cout); if (f || v != null) n = { f, cout: v, txt: c.g.cout && String(c.g.cout).length <= 24 && v != null ? String(c.g.cout) : coutTxt(v) }; }
      else if (c.src === "elec") { const K = window.KIT && KIT.KITS[c.id]; let v = null; if (K) { const L = ((K.niveaux || []).length ? K.niveaux : [[null]]).map((x) => KIT.calc(c.id, x[0] ? { niveau: x[0] } : {}).total).filter((x) => isFinite(x)); if (L.length) v = Math.min(...L); } const f = etoilesDe(c.g.niveau); if (f || v != null) n = { f, cout: v, txt: v != null ? "dès " + coutTxt(v) : "" }; }
      else if (c.src === "tour2") { const it = T2.IT.find((x) => x.id === c.id), v = boisTour(T2.calc(c.id, {})); n = { f: etoilesDe(it && it.niveau), cout: v, txt: v != null ? "bois " + coutTxt(v) : "" }; }
      else if (c.src === "p3d" && window.PRINT3D) { const r = PRINT3D.calc(c.id, {}), vol = Math.abs(r.tris.reduce((s1, [a, b, d]) => s1 + (a[0] * (b[1] * d[2] - b[2] * d[1]) - a[1] * (b[0] * d[2] - b[2] * d[0]) + a[2] * (b[0] * d[1] - b[1] * d[0])) / 6, 0)), gr = Math.max(1, Math.round(vol / 1000 * 1.24 * 0.6)), v = gr * 0.025; n = { f: Math.max(r.bb[0], r.bb[1]) > 220 ? 3 : 4, cout: v, txt: coutTxt(v) + " de filament" }; }
    } catch (e) { n = null; }
    notesC.set(k, n); return n;
  }
  function noteProjet(p) {
    try {
      const GEN = p.src === "pal" ? PAL.GEN : COM.GEN;
      if (p.type === "catalogue" && (p.src === "com" || p.src === "pal") && GEN[p.id]) { const r = p.src === "pal" ? PAL.calc(p.id, p.params) : COM.calc(p.id, p.params); r.g = r.g || GEN[p.id]; return noteModele(r); }
      if (p.type === "elec" && window.KIT && KIT.KITS[p.id]) { const k = KIT.calc(p.id, p.params || {}), e = (window.ELEC || []).find((x) => x.id === p.id), N = k.K.niveaux || [], f0 = etoilesDe(e && e.niveau), dur = N.length > 2 && k.p.niveau === N[N.length - 1][0]; return { f: f0 ? Math.max(1, f0 - (dur ? 1 : 0)) : null, cout: k.total, txt: coutTxt(k.total) }; }
      if (p.type === "tour2" && T2 && T2.IT.some((x) => x.id === p.id)) { const it = T2.IT.find((x) => x.id === p.id), v = boisTour(T2.calc(p.id, p.params)); return { f: etoilesDe(it.niveau), cout: v, txt: v != null ? "bois " + coutTxt(v) : "" }; }
      if (p.type === "ia") { const r = p.result || {}, L = (r.courses || []).map((x) => prixDe(x.prix_estime)).filter((v) => v != null), v = L.length ? L.reduce((a, b) => a + b, 0) : null, f = etoilesDe(r.niveau); return f || v != null ? { f, cout: v, txt: coutTxt(v) } : null; }
    } catch (e) { /* projet d'une ancienne version */ }
    return null;
  }
  // tri et filtres communs au catalogue et à Mes projets ; les éléments sans note restent à la fin
  const FFAC = [["0", "Facilité : toutes"], ["3", "★★★ et plus"], ["4", "★★★★ et plus (facile)"], ["5", "★★★★★ (très facile)"]];
  const FBUD = [["0", "Budget : tous"], ["20", "≤ 20 €"], ["50", "≤ 50 €"], ["100", "≤ 100 €"], ["200", "≤ 200 €"], ["500", "≤ 500 €"], ["1000", "≤ 1 000 €"]];
  const FTRI = (def) => [["", def], ["fac", "Les plus faciles d'abord"], ["dif", "Les plus difficiles d'abord"], ["eco", "Les moins chers d'abord"], ["cher", "Les plus chers d'abord"]];
  const selF = (id, L, v, lab) => `<select id="${id}" aria-label="${lab}" style="padding:6px;font-size:14px;max-width:100%">${L.map((o) => `<option value="${o[0]}" ${String(v || "") === o[0] ? "selected" : ""}>${esc(o[1])}</option>`).join("")}</select>`;
  const filtresHTML = (pre, F, triDef) => `<div class="noprint" style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">${selF(pre + "fac", FFAC, F.fac, "Facilité")}${selF(pre + "bud", FBUD, F.bud, "Budget maximum")}${selF(pre + "tri", FTRI(triDef), F.tri, "Ordre")}</div>`;
  const garde = (n, F) => (!(Number(F.fac) > 0) || (n && n.f >= Number(F.fac))) && (!(Number(F.bud) > 0) || (n && n.cout != null && n.cout <= Number(F.bud)));
  function trie(L, tri, noteDe) {   // tri stable : à égalité, l'ordre d'origine est gardé
    if (!tri) return L; const val = (x) => { const n = noteDe(x); return !n ? null : tri === "fac" || tri === "dif" ? n.f : n.cout; }, sg = tri === "fac" || tri === "cher" ? -1 : 1;
    return L.map((x, k) => [x, val(x), k]).sort((a, b) => (a[1] == null) - (b[1] == null) || (a[1] == null ? 0 : sg * (a[1] - b[1])) || a[2] - b[2]).map((a) => a[0]);
  }
  // remplit les étoiles et prix des cartes par petits paquets, sans bloquer l'affichage du catalogue
  let jobNotes = 0;
  function notesDifferees(g) {
    const tok = ++jobNotes, L = [...g.querySelectorAll(".fc[data-nk]")]; let k = 0;
    const pas = () => { if (tok !== jobNotes) return; const t0 = performance.now();
      while (k < L.length && performance.now() - t0 < 12) { const el = L[k++], c = CAT[Number(el.dataset.nk)]; if (!el.isConnected || !c) continue; const h = noteHTML(noteCat(c)); if (h) el.outerHTML = h; else el.removeAttribute("data-nk"); }
      if (k < L.length) setTimeout(pas, 0); };
    setTimeout(pas, 0);
  }
  const noteHTML = (n) => n && (n.f || n.txt) ? `<div class="fc" data-f="${n.f || ""}" data-c="${n.cout == null ? "" : Math.round(n.cout * 100) / 100}">${ETOILES(n.f)}${n.txt ? `${n.f ? " · " : ""}<span>${esc(n.txt)}</span>` : ""}</div>` : "";
  function estimeCat(c) { if (c.src !== "com" && c.src !== "pal") return null; const k = c.src + c.id; if (!estC.has(k)) { let e = null; try { const r = c.src === "pal" ? PAL.calc(c.id, {}) : COM.calc(c.id, {}); r.g = r.g || c.g; e = estime(r); } catch (er) { /* rien */ } estC.set(k, e); } return estC.get(k); }
  // ---------- assemblages détaillés + outils à préparer ----------
  function assemblagesInfo(r) {
    const parts = (r.parts || []).filter((x) => x.mat !== "metal" && !(x.stock && COM.ST[x.stock] && COM.ST[x.stock].mat === "metal")); if (!parts.length && !r.metal) return null;
    const cnt = new Map(); parts.forEach((x) => cnt.set(x.e, (cnt.get(x.e) || 0) + x.q)); const e = parts.length ? [...cnt].sort((a, b) => b[1] - a[1])[0][0] : 0;
    const pan = parts.some((x) => x.stock && COM.ST[x.stock] && COM.ST[x.stock].mat === "panneau"), fx = r.p && r.p.fixation, mode = fx || (pan ? "panneau" : "vis"), R5 = (v) => Math.round(v / 5) * 5;
    const vd = e <= 18 ? 4 : e <= 27 ? 5 : 6, vl = Math.min(120, R5(e * 2.5)), td = [6, 8, 10, 12].reduce((a, b) => (Math.abs(b - e / 3) < Math.abs(a - e / 3) ? b : a)), tl = td * 4 + (td === 6 ? 6 : 0);
    const big = parts.filter((x) => Math.min(x.l, x.e) >= 40).sort((a, b) => b.l * b.e - a.l * a.e)[0];
    const rows = [], outils = ["Mètre ruban + réglet", "Équerre de menuisier", "Crayon de menuisier / cutter de traçage", "Serre-joints : " + Math.max(4, Math.min(12, Math.ceil(parts.reduce((a, x) => a + x.q, 0) / 4))) + " (ouverture ≥ " + Math.round(Math.min(1500, Math.max(300, ...[r.bb.x1 - r.bb.x0, r.bb.y1 - r.bb.y0].map((v) => Math.min(v, 1200))))) + " mm)"];
    if (mode === "vis" || mode === "panneau") { rows.push(["Vis", `Ø ${vd} × ${vl} mm (2,5 × l'épaisseur ${e} mm)`], ["Avant-trou", `Ø ${String(Math.round(vd * 0.7 * 10) / 10).replace(".", ",")} mm dans la pièce qui reçoit, Ø ${vd} mm dans la pièce traversée + fraisage`], ["Nombre", "2 vis par jonction jusqu'à 100 mm de large, puis 1 tous les 15 cm ; colle en plus si l'assemblage ne se démonte pas"]); outils.push(`Mèches bois Ø ${String(Math.round(vd * 0.7 * 10) / 10).replace(".", ",")} et Ø ${vd} + fraise à chanfreiner`, "Embouts de vissage (Torx/Pozi) + visseuse"); }
    if (mode === "panneau") { rows.push(["Caissons", `Tourillons Ø 8 × 35 tous les 96–128 mm + colle (ou vis d'assemblage 4 × 50 / excentriques Ø 15)`], ["Fond", "Rainure de 6 mm à 10 mm du bord (défonceuse / scie sur table) ou fond cloué en applique"]); outils.push("Gabarit à tourillons (à imprimer en 3D) + mèche Ø 8 avec bague de profondeur"); }
    if (mode === "tourillons") { rows.push(["Tourillons", `Ø ${td} × ${tl} mm (≈ 1/3 de l'épaisseur ${e} mm)`], ["Perçage", `profondeur ${Math.round(tl / 2 + 1)} mm de chaque côté, entraxe 32 à 64 mm, 2 minimum par jonction`], ["Collage", "colle vinylique D3, serrage 1 h, séchage 24 h"]); outils.push(`Mèche à bois Ø ${td} + bague de profondeur à ${Math.round(tl / 2 + 1)} mm`, "Pointes de centrage Ø " + td + " (ou gabarit 3D)"); }
    if (mode === "tenon" && big) { const te = Math.round(Math.min(big.e, big.l) / 3), tlen = Math.min(45, Math.round(Math.max(big.e, big.l) * 2 / 3)); rows.push(["Tenon", `épaisseur ${te} mm (1/3), longueur ${tlen} mm, épaulements 8–10 mm`], ["Mortaise", `${te} × (largeur du tenon) × ${tlen + 2} mm de profondeur`], ["Cheville", `Ø 8 à 10 mm à 12 mm de l'épaulement ; percer le tenon décalé de 1,5 mm (tire-cheville : l'assemblage se serre tout seul)`]); outils.push(`Bédane ${te} mm + ciseau à bois`, "Scie à dos (ou scie à tenon)", "Trusquin (ou trusquin 3D)", "Mèche Ø 8 / Ø 10"); }
    if (r.metal) { rows.push(["Métal", "Pointer aux 4 coins, contrôler l'équerrage (diagonales), puis souder en alternant les côtés (limite les déformations)"]); outils.push("Aimants d'angle de soudure", "Brosse métallique + meule à lamelles"); }
    outils.push("Papier de verre 80 / 120 / 180 + cale (ou ponceuse)");
    return { mode, e, rows, outils };
  }
  function assemblagesHTML(r) { const a = assemblagesInfo(r); if (!a || !a.rows.length) return "";
    const fig = { tenon: `<svg viewBox="0 0 220 90" style="max-width:280px"><rect x="10" y="20" width="90" height="50" fill="#e8cfa6" stroke="#5a4326"/><rect x="100" y="35" width="40" height="20" fill="#e8cfa6" stroke="#5a4326"/><rect x="160" y="10" width="50" height="70" fill="#d4b47f" stroke="#5a4326"/><rect x="160" y="35" width="42" height="20" fill="#fff" stroke="#5a4326" stroke-dasharray="3 2"/><text x="112" y="30" font-size="9">tenon</text><text x="162" y="88" font-size="9">mortaise</text></svg>`,
      tourillons: `<svg viewBox="0 0 220 90" style="max-width:280px"><rect x="10" y="20" width="90" height="50" fill="#e8cfa6" stroke="#5a4326"/><rect x="120" y="20" width="90" height="50" fill="#d4b47f" stroke="#5a4326"/>${[32, 58].map((y) => `<rect x="88" y="${y - 3}" width="44" height="6" rx="3" fill="#c39c62" stroke="#5a4326"/>`).join("")}<text x="95" y="85" font-size="9">tourillons</text></svg>`,
      vis: `<svg viewBox="0 0 220 90" style="max-width:280px"><rect x="10" y="10" width="200" height="25" fill="#e8cfa6" stroke="#5a4326"/><rect x="80" y="35" width="40" height="50" fill="#d4b47f" stroke="#5a4326"/><line x1="100" y1="12" x2="100" y2="70" stroke="#555" stroke-width="3"/><polygon points="94,12 106,12 100,18" fill="#555"/><text x="125" y="70" font-size="9">vis + avant-trou</text></svg>` };
    return `<h3>Assemblages (calculés sur tes pièces)</h3>${fig[a.mode === "panneau" ? "tourillons" : a.mode] || ""}<div class="tw"><table>${a.rows.map((x) => `<tr><th style="text-align:left">${esc(x[0])}</th><td>${esc(x[1])}</td></tr>`).join("")}</table></div><h4>Outils à préparer</h4><ul>${a.outils.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`; }
  // transport : barres et panneaux trop longs pour la voiture -> où les faire couper en magasin
  function transportHTML(r) {
    const vmax = Number(store.get("ac_voiture", 0)); if (!vmax) return ""; const ST = COM.ST || {}, L = [];
    Object.keys(r.p1 || {}).forEach((k) => { const st = ST[k]; if (!st || st.palette || !(st.L > vmax)) return; (r.p1[k] || []).forEach((bar, i) => { const its = ((bar.segs && bar.segs[0] && bar.segs[0].lanes && bar.segs[0].lanes[0]) || { items: bar.items || [] }).items; let cum = 0, cut = 0; for (const it of its) { if (cum + it.L > vmax) break; cum += it.L + 3; cut = cum; } L.push(`${st.label} n° ${i + 1}/${r.p1[k].length} : faire couper à ${cut ? cut : Math.round(st.L / 2)} mm${cut ? " (aucune pièce coupée en deux)" : ""}`); }); });
    Object.keys(r.pp || {}).forEach((k) => { const st = ST[k]; if (st && Math.max(st.L || 0, st.W || 0) > vmax) L.push(`${st.label} : demander la découpe en magasin en suivant le plan de découpe (bandes)`); });
    return L.length ? `<div class="lim"><b>Transport (ta voiture : ${vmax} mm maxi)</b><ul>${L.slice(0, 12).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : `<p class="muted">Transport : tout rentre dans ta voiture (${vmax} mm).</p>`; }
  // plans de pièces (une vue cotée par pièce différente) pour le PDF
  function plansPieces(r) {
    const m = new Map(); (r.parts || []).forEach((x) => { const k = [x.nom, x.L, x.l, x.e].join("|"); m.set(k, (m.get(k) || { x, q: 0 })); m.get(k).q += x.q; });
    return [...m.values()].map(({ x, q }) => { const W = 600, sc = Math.min((W - 120) / x.L, 160 / Math.max(x.l, 1)), w = x.L * sc, h = Math.max(6, x.l * sc), he = Math.max(4, x.e * sc), oy = 30, oy2 = oy + h + 50;
      const st = x.stock && COM.ST[x.stock] ? COM.ST[x.stock].label : x.autre || x.mat || "";
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${oy2 + he + 40}" font-family="Helvetica" font-size="12"><rect x="60" y="${oy}" width="${w}" height="${h}" fill="#f3e7d3" stroke="#000"/><line x1="60" y1="${oy - 12}" x2="${60 + w}" y2="${oy - 12}" stroke="#a33"/><text x="${60 + w / 2}" y="${oy - 16}" text-anchor="middle" fill="#a33">${x.L} mm</text><line x1="${70 + w}" y1="${oy}" x2="${70 + w}" y2="${oy + h}" stroke="#a33"/><text x="${76 + w}" y="${oy + h / 2 + 4}" fill="#a33">${x.l} mm</text><text x="4" y="${oy + h / 2 + 4}">dessus</text><rect x="60" y="${oy2}" width="${w}" height="${he}" fill="#e8d6b8" stroke="#000"/><text x="${76 + w}" y="${oy2 + he / 2 + 4}" fill="#a33">${x.e} mm</text><text x="4" y="${oy2 + he / 2 + 4}">chant</text></svg>`;
      return `<h3>${esc(x.nom)} — ${q} pièce(s)</h3><p>${x.L} × ${x.l} × ${x.e} mm · ${esc(st)}</p>${svg}`; }).join("");
  }
  // surface de bois à traiter et quantités de finition (toutes faces des pièces en bois)
  function finitionQ(r) {
    const S = (r.boxes || []).filter((b) => !b.deco && !b.cache && b.mat !== "metal" && b.mat !== "resine").reduce((a, b) => a + 2 * (b.dx * b.dy + b.dy * b.dz + b.dx * b.dz), 0) / 1e6, ext = !!(r.ext || (r.g && r.g.ext));
    const fL = (v) => v < 0.25 ? "0,25 L" : (Math.ceil(v * 4) / 4).toLocaleString("fr-FR") + " L", cire = Math.max(50, Math.ceil(S) * 50), feuilles = Math.max(1, Math.ceil(S / 1.5));
    const B = ext ? [["Saturateur ou lasure à l'huile de lin (2 couches)", S / 4, "L", "satur"], ["Papier de verre grains 80 et 120", feuilles * 2, "feuilles", "papier"], ["Pinceau plat 50 mm + chiffons de coton", 1, "", "pinceau"]]
      : [["Huile de lin cuite (3 couches)", S / 5, "L", "huile"], ["Essence de térébenthine végétale (1re couche coupée)", S / 25, "L", "essence"], ["Cire d'abeille (option, 2 couches)", cire, "g", "cire"], ["Papier de verre grains 120, 180 et 240", feuilles * 3, "feuilles", "papier"], ["Laine d'acier 0000 + chiffons de coton", 1, "", "laine"]];
    const st = store.get("ac_stock_fin", {}), fq = (q, u) => u === "L" ? fL(q) : u === "g" ? Math.ceil(q / 50) * 50 + " g" : u ? Math.ceil(q) + " " + u : Math.ceil(q);
    const courses = B.map(([n, q, u, k]) => { const a = Number(st[k]) || 0; return a >= q - 1e-9 && a > 0 ? [n, "✓ déjà en stock (" + fq(a, u) + ")"] : a > 0 ? [n, fq(q - a, u) + " à acheter (" + fq(a, u) + " en stock)"] : [n, fq(q, u)]; });
    return { S, ext, fL, cire, courses };
  }
  // en-tête des fiches sur téléphone : l'objet fini d'abord (rendu calculé à tes cotes), les réglages ensuite
  function heroHTML(r) { try { return `<b class="hero-t">${esc(String(r.g.titre).split(" (")[0])}</b>${PAL.rendu(r.boxes, 640, 260, { fond: true })}`; } catch (e) { return ""; } }
  // recherche YouTube du projet (s'ouvre dans l'appli YouTube ou le navigateur)
  function ytLien(titre, src) {
    const q = String(titre || "").split(/ \(| : | — | – |, /)[0].replace(/\s+/g, " ").trim(); if (!q) return "";
    const plus = src === "elec" ? " ESP32 Arduino" : src === "tour2" || src === "tour" ? " tournage sur bois" : " fabrication";
    return `<p class="noprint yt"><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(q + plus)}" target="_blank" rel="noopener">▶ Voir des vidéos de fabrication</a> <span class="muted">(YouTube : pour voir les gestes ; les cotes, la liste de courses et les prix restent ici)</span></p>`;
  }
  function ficheCatalogue(r) {
    const g = r.g, pal = !!r.cp, res = !!g.resine;
    const nb = r.parts.reduce((a, p) => a + p.q, 0);
    let h = `<h2>${esc(g.titre)}</h2><p class="lead">${esc(g.resume)}</p>${ytLien(g.titre, "com")}<p>`;
    h += g.params.filter((d) => !d.showIf || r.p[d.showIf[0]] === d.showIf[1]).map((d) => `<span class="tag">${esc(d.label)} : ${d.type === "text" ? esc(r.p[d.id]) : d.type === "select" ? esc((d.options.find((o) => o[0] === r.p[d.id]) || [null, r.p[d.id] === "stock" ? COM.BOIS.stock && COM.BOIS.stock.label : r.p[d.id] === "STK" ? COM.PANS.STK : ""])[1]) : r.p[d.id] + (d.unit === "" ? "" : " mm")}</span>`).join("") + `</p>`;
    const k1 = pal ? [r.totalPal, "palette(s)"] : res ? [g.volume(r.p) + " " + (g.unite || "ml"), "de résine"] : r.budget ? ["≈ " + r.budget + " €", "de bois / métal"] : [r.achats.length, "type(s) de matériau"];
    h += `<div class="kpi"><div><b>${k1[0]}</b><span>${k1[1]}</span></div><div><b>${nb}</b><span>pièces</span></div>${(() => { const e = estime(r), nm = noteModele(r); return e ? `<div><b>${esc(e.txt.replace(/ \(.*\)/, ""))}</b><span>${ETOILES(nm.f)} ${esc(e.niv)}${e.adj ? " · à ton rythme" : ""}</span></div>` : ""; })()}<div><b>${R(r.bb.x1 - r.bb.x0)}×${R(r.bb.y1 - r.bb.y0)}×${R(r.bb.z1 - r.bb.z0)}</b><span>hors tout (mm)</span></div></div>`;
    if (r.note) h += `<div class="note">${esc(r.note)}</div>`;
    if (window.essence && r.p && r.p.bois) { const e = essence(r.p.bois === "libre" ? r.p.essence : { chene: "chene", douglas: "douglas", pin: "pin", autoclave: "pin", palette: "sapin" }[r.p.bois]); if (e) h += `<p class="muted noprint"><b>${esc(e[1])} :</b> ${esc(e[8])} Finition : ${esc(e[7].toLowerCase())}.${r.ext && !/^Oui/.test(e[4]) && r.p.bois !== "autoclave" ? ` <span class="ko">Attention : essence peu durable dehors.</span>` : ""}</p>`; }
    { const { S, fL, cire } = finitionQ(r);
      if (S > 0.05) h += `<div class="note"><b>Finition : ${S.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} m² de bois à traiter</b> (toutes faces) — ` + (r.ext || g.ext ? `saturateur 2 couches ≈ ${fL(S / 4)} · lasure à l'huile de lin 2 couches ≈ ${fL(S / 6)} · peinture 2 couches ≈ ${fL(S / 6)}` : `huile de lin 3 couches ≈ ${fL(S / 5)} · cire d'abeille 2 couches ≈ ${cire} g · vernis 2 couches ≈ ${fL(S / 6)}`) + `. <a href="#" data-fi="${CAT.findIndex((c) => c.src === "fiche" && c.id === "at_choix")}">Quelle finition choisir ?</a></div>`; }
    if (pal) { const ALT = { table_basse: "table_basse_c", banc: "banc_commerce", bac_potager: "table_culture", etagere: "etagere_indus", compost: "composteur_3bacs", lit: "lit_cadre", tete_lit: "tete_lit_cadre", table_jardin: "table_jardin_c", coffre: "coffre_jouets", range_buches: "abri_buches", etabli: "etabli_commerce", tabouret: "tabouret_bas", salon: "banc_dossier" }, a = ALT[r.id]; h += `<div class="note">Ce modèle est dessiné pour les <b>planches de palette</b> (dimensions fixes).${a && COM.GEN[a] ? ` Pour choisir ton bois (pin, douglas, chêne, autoclave, palette, panneaux…) : <a href="#" data-alt="${a}"><b>${esc(COM.GEN[a].titre)}</b></a>.` : ""}</div>`; }
    const nts = (r.notes || []).slice(); if (pal && COM.verif) COM.verif(r.boxes, {}).forEach((t) => nts.push(t));
    nts.forEach((n) => { const cl = /^Attention|plus longue|dépasse/.test(n) ? "warn" : /^Limite/.test(n) ? "lim" : "note"; h += `<div class="${cl}">${cl === "lim" ? "⚠️ " : ""}${esc(n)}</div>`; });
    h += `<div class="btns noprint" style="margin:4px 0"><button class="btn sec" id="v3dm">Vue 3D : tourner au doigt, éclaté, montage pas à pas</button></div><div class="views">${PAL.rendu(r.boxes, 640, 360, { fond: true, grain: true })}<p class="muted noprint" style="font-size:12.5px;margin:2px 0 6px;text-align:center">Rendu calculé de l'objet fini, à tes cotes (ce n'est pas une photo) : il change avec tes réglages.</p><div class="views2">${PAL.ortho(r.boxes, "face", 340, 240, r.bb)}${PAL.ortho(r.boxes, "cote", 340, 240, r.bb)}</div>${PAL.ortho(r.boxes, "dessus", 640, 260, r.bb)}</div>`;
    h += `<p class="muted">Bois clair : bois · gris : acier${r.boxes.some((b) => b.deco) ? " (ou exemples d'objets rangés, non fabriqués)" : ""} · vert : autre bois · bleu : résine. Cotes en mm.</p>`;
    if (g.plan2d) { try { const pl = g.plan2d(r.p), mm = pl.svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), w = mm ? +mm[1] : 0, hh = mm ? +mm[2] : 0;
      h += `<h3>Gabarit / plan de découpe</h3><p class="muted">${pl.n ? pl.n + " découpes. " : ""}Dimensions réelles ${R(w)} × ${R(hh)} mm. Le bouton « SVG » donne un fichier vectoriel à l'échelle (mm) pour une CNC, une découpe laser, un fablab, ou pour l'imprimer en grand.</p><div class="tplan">${pl.svg.replace(/width="[^"]+mm" height="[^"]+mm"/, 'style="width:100%;height:auto"')}</div>` + (w <= 600 && hh <= 600 ? `<h4>Gabarit à l'échelle 1 (dans le PDF)</h4><div class="tplan" data-mm="1" style="display:none">${pl.svg}</div>` : "") + `<div class="btns noprint"><button class="btn sec" id="svgdl">Télécharger le SVG (CNC / laser)</button><button class="btn sec" id="a4dl">Gabarit 1:1 en pages A4 (PDF)</button></div>`; } catch (e) {} }
    h += montageHTML(r);
    if (!res) h += assemblagesHTML(r);
    if ((S.fromStock || inv().length) && !res) h += stockSection(r);
    h += `<h3>Liste de débit</h3><div class="tw"><table><tr><th>Pièce</th><th>Qté</th><th>L</th><th>l</th><th>Ép.</th><th>Matière</th></tr>`;
    r.parts.forEach((p) => {
      const src = p.stock ? COM.ST[p.stock].label : p.mat === "planche" ? "Planche de palette" : p.mat === "palette" ? "Palette entière" : p.mat === "resine" ? "Résine" : p.mat === "bois" ? "Bois" : (p.autre || "Autre bois");
      h += `<tr><td>${esc(p.nom)}</td><td>${p.q}</td><td>${p.L}</td><td>${p.l}</td><td>${p.e}</td><td>${esc(src)}</td></tr>`;
    });
    h += `</table></div>`;
    h += piecesHTML(r);
    if (pal) {
      if (r.cp.bins && r.cp.bins.length || r.cp.erreur) h += `<h3>Plan de découpe dans les palettes (${r.cp.palettes || 0})</h3><div class="tw">${PAL.decoupe(r.cp, 760)}</div>`;
      if (r.palEntieres) h += `<div class="note">${r.palEntieres} palette(s) entière(s) utilisée(s) telles quelles.</div>`;
    } else if (!res) {
      h += `<h3>Liste de courses</h3><div class="tw"><table><tr><th>Article</th><th>Quantité</th><th>Où</th></tr>${r.achats.map((a) => `<tr><td>${esc(a[0])}</td><td>${esc(a[1])}</td><td>${esc(a[2])}</td></tr>`).join("")}</table></div>`;
      h += transportHTML(r);
      if (r.budget) h += `<p class="budget">Budget bois / panneaux / métal ≈ <b>${r.budget} €</b> (prix indicatifs grande surface, hors quincaillerie et finition).</p>`;
      h += `<h3>Plan de découpe</h3><p class="muted">Trait de scie 3 mm. Les grandes surfaces de bricolage découpent souvent les panneaux sur place.</p>${COM.decoupeSVG(r.p1, r.pp, 760)}`;
    }
    const autres = (g.autresFourn ? g.autresFourn(r.p) : []).concat(pal ? r.autres.map((a) => [`${a.autre || "Autre bois"} – ${a.nom}`, `${a.q} × ${a.L} mm`]) : []);
    if (autres.length) h += `<h3>${res ? "Matériaux et fournitures" : "Autres fournitures"}</h3><div class="tw"><table><tr><th>Désignation</th><th>Quantité</th></tr>${autres.map((x) => `<tr><td>${esc(x[0])}</td><td>${esc(x[1])}</td></tr>`).join("")}</table></div>`;
    const q = r.quinc || g.quinc(r.p);
    if (q.length) h += `<h3>Quincaillerie</h3><div class="tw"><table><tr><th>Article</th><th>Qté</th></tr>${q.map((x) => `<tr><td>${esc(x[0])}</td><td>${x[1]}</td></tr>`).join("")}</table></div>`;
    const usePal = pal || r.p.bois === "palette", usePan = r.parts && r.parts.some((x) => x.stock && COM.ST[x.stock] && COM.ST[x.stock].panneau && COM.ST[x.stock].mat === "panneau");
    const outils = res ? COM.OUTILS.resine : COM.OUTILS.bois.concat(usePal ? COM.OUTILS.palette : [], usePan ? COM.OUTILS.panneau : [], r.metal ? COM.OUTILS.metal : []);
    if (MA && !res) h += machinesHTML(r);
    h += `<h3>Petit outillage</h3><ul>${outils.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    if (usePal) h += `<h3>Préparer le bois de palette</h3><ol>${PAL.PREPA.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`;
    h += `<h3>Fabrication pas à pas</h3><ol>${(r.etapes || g.etapes(r.p)).map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`;
    const fin = res ? COM.FIN.resine : pal ? PAL.FINITION[g.ext ? "ext" : "int"] : COM.FIN[r.ext ? "bois_ext" : "bois_int"].concat(r.metal ? COM.FIN.metal : []);
    h += `<h3>Ponçage et finition</h3><ol>${fin.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`;
    if (!res && r.parts && r.parts.length) { const bois = r.parts.filter((x) => x.mat !== "metal" && !(x.stock && COM.ST[x.stock] && COM.ST[x.stock].mat === "metal")), met = r.parts.filter((x) => !bois.includes(x));
      const surf = (arr) => arr.reduce((a, x) => a + x.q * 2 * (x.L * x.l + x.L * x.e + x.l * x.e), 0) / 1e6, sb = surf(bois), sm = surf(met);
      const lit = (m2, rend, c) => Math.max(0.25, Math.ceil(m2 * c / rend * 4) / 4);
      if (sb > 0.05) h += `<div class="note"><b>Quantité de finition (bois) :</b> surface ≈ ${sb.toFixed(1)} m² (toutes faces). Pour 2 couches : huile ≈ ${lit(sb, 15, 2)} L · vernis ≈ ${lit(sb, 12, 2)} L · lasure / saturateur ≈ ${lit(sb, 10, 2)} L · peinture ≈ ${lit(sb, 10, 2)} L (+ sous-couche ≈ ${lit(sb, 10, 1)} L). Rendements moyens : vérifier le pot.</div>`;
      if (sm > 0.05) h += `<div class="note"><b>Quantité de finition (métal) :</b> surface ≈ ${sm.toFixed(1)} m² → antirouille ≈ ${lit(sm, 10, 1)} L + laque ≈ ${lit(sm, 12, 2)} L, ou ≈ ${Math.ceil(sm / 1.5)} bombe(s) de 400 ml par couche.</div>`; }
    if (res) h += `<div class="warn"><b>Sécurité résine :</b> gants nitrile, lunettes, masque à cartouches A2-P2, pièce ventilée. La réaction dégage de la chaleur : ne jamais couler plus épais que la notice (risque de surchauffe, fumées, fissures).</div>`;
    if (r.metal) h += `<div class="warn"><b>Sécurité métal :</b> lunettes et gants pour la coupe, masque de soudure automatique, vêtements coton, extincteur à portée, rien d'inflammable à moins de 5 m.</div>`;
    if (window.PLANNING) { const en = PLANNING.entretien(r); if (en.length) h += `<h3>Entretien</h3><ul>${en.map((x) => `<li><b>${esc(x.quand)} :</b> ${esc(x.quoi)}</li>`).join("")}</ul><div class="btns noprint"><button class="btn sec" id="entIcs">Ajouter ces rappels à mon agenda</button></div>`; }
    const OF = window.OUTILS_FAB;
    if (OF) { const txt = [g.titre, g.mots, (r.etapes || []).join(" "), (q || []).map((x) => x[0]).join(" ")].join(" "), ids = OF.outilsPour(txt, r.id); if (usePal && r.id !== "arrache_palette") ids.push("arrache_palette");
      h += `<div class="noprint">${lienCards(ids.filter((id) => id !== r.id), "Outils que tu peux fabriquer pour cette réalisation")}</div>`; }
    if (window.elecPour) { const ep = elecPour(r.id || "", g.titre); if (ep.length) h += `<div class="noprint"><h3>Électronique pour ce projet (montage + programme)</h3>${ep.map((e) => { const i = CAT.findIndex((c) => c.src === "elec" && c.id === e.id); return `<div class="match" data-li="${i}"><div class="ficon" style="background:#2c6e8f;width:140px;height:100px;flex:none">Électronique</div><div><b>${esc(e.titre)}</b><br><span class="muted">${esc(e.resume)}</span></div></div>`; }).join("")}</div>`; }
    h += `<div class="noprint">${lienP3D([g.titre, g.mots || "", r.achats ? r.achats.map((a) => a[0]).join(" ") : "", (q || []).map((x) => x[0]).join(" ")].join(" "))}</div>`;
    const fl = (g.liens || []).map((id) => CAT.findIndex((c) => c.src === "fiche" && c.id === id)).filter((i) => i >= 0);
    if (fl.length) h += `<h3>Savoir-faire lié</h3><ul class="noprint">${fl.map((i) => `<li><a href="#" data-fi="${i}">${esc(CAT[i].g.titre)}</a></li>`).join("")}</ul>`;
    return h;
  }

  // ---------- stock ----------
  const inv = () => store.get("ac_stock", []);
  STOCK.apply(inv());
  function stockSection(r) {
    const ev = STOCK.evaluate(Object.assign({}, r, r.cp ? { src: "pal" } : {}), inv());
    let h = `<div class="panel" style="background:#f2f7ee"><h3 style="margin-top:0">Avec ton stock</h3><div class="cov"><i style="width:${R(ev.cov * 100)}%"></i></div><p><b>${R(ev.cov * 100)} %</b> du bois/métal vient de ton stock.</p>`;
    if (ev.used.length) h += `<p class="muted">Utilisé : ${ev.used.map((u) => `${esc(u[0])} × ${esc(u[1])}`).join(" · ")}</p>`;
    h += ev.buy.length ? `<h4>À acheter en plus</h4><div class="tw"><table><tr><th>Article</th><th>Qté</th><th>≈ €</th></tr>${ev.buy.map((b) => `<tr><td>${esc(b[0])}</td><td>${esc(b[1])}</td><td>${b[3] ? b[3] : "—"}</td></tr>`).join("")}</table></div>${ev.budget ? `<p class="budget">Total à acheter ≈ <b>${ev.budget} €</b> + quincaillerie.</p>` : ""}` : `<p><b>Rien à acheter en bois ni en métal</b> (seulement la quincaillerie).</p>`;
    return h + `</div>`;
  }
  function renderStock() {
    const list = inv(), T = STOCK.TYPES, f = S.sf || (S.sf = { t: "planche", e: "", w: "", L: "", W: "", q: 1 });
    let h = `<h2>J'ai ça en stock</h2><p class="lead">Note le bois, les panneaux, les palettes et les tubes que tu as. L'appli cherche ce que tu peux fabriquer avec, adapte les cotes à tes planches et te dit ce qu'il manque à acheter.</p>`;
    if (window.PLANNING) { const sel = S.recup || (S.recup = []); h += `<div class="panel"><h3 style="margin-top:0">Je recycle</h3><p class="muted">Qu'as-tu à récupérer ? L'appli te montre ce qu'on peut en faire.</p><div class="chips" style="flex-wrap:wrap">${PLANNING.RECUP.map((x) => `<button class="chip ${sel.includes(x[0]) ? "on" : ""}" data-rc="${x[0]}">${esc(x[1])}</button>`).join("")}</div><div id="rcRes"></div></div>`; }
    { const st = store.get("ac_stock_fin", {}), FIN = COMPSTOCK.FIN;
      h += `<div class="panel"><h3 style="margin-top:0">Mes produits de finition</h3><p class="muted">Ce que tu as déjà : déduit du rayon « Peinture et finitions » des courses de chaque modèle.</p><div class="sform">${FIN.map(([k, l, u]) => `<label style="font-size:13px">${esc(l)}${u ? ` (${u})` : ""}</label><input data-sfin="${k}" type="number" inputmode="decimal" min="0" step="${u === "L" ? 0.25 : 1}" value="${st[k] || ""}">`).join("")}</div></div>`; }
    h += `<div class="panel"><h3 style="margin-top:0">Avec mes chutes</h3><p class="muted">Une chute par ligne, en mm : longueur × largeur × épaisseur (× nombre). Ex. « 600x300x18 », « 900x145x27 x3 ».</p><textarea id="chT" rows="3" style="width:100%">${esc(store.get("ac_chutes", ""))}</textarea><div class="btns"><button class="btn sec" id="chGo">Que puis-je faire avec ?</button></div><div id="chRes"></div></div>`;
    h += stockCompHTML();
    h += `<div class="panel"><h3 style="margin-top:0">Mon stock (${list.length})</h3>`;
    if (!list.length) h += `<p class="muted">Vide pour l'instant : ajoute tes matériaux ci-dessous.</p>`;
    list.forEach((it, i) => { h += `<div class="sitem"><span>${esc(STOCK.desc(it))}</span><button data-sm="${i}">−</button><b>${it.q}</b><button data-sp="${i}">+</button><button data-sd="${i}">✕</button></div>`; });
    h += `<h4>Ajout rapide</h4><div class="chips" style="flex-wrap:wrap">${STOCK.PRESETS.map((p, i) => `<button data-pr="${i}">+ ${esc(p[0])}</button>`).join("")}</div>`;
    h += `<h4>Ajouter sur mesure (mm)</h4><div class="sform"><select id="st" style="grid-column:1/3">${Object.keys(T).map((k) => `<option value="${k}" ${f.t === k ? "selected" : ""}>${esc(T[k].label)}</option>`).join("")}</select>`;
    T[f.t].champs.forEach(([k, lab]) => { h += `<input inputmode="numeric" data-sf="${k}" placeholder="${esc(lab)}" value="${esc(f[k] || "")}">`; });
    h += `<input inputmode="numeric" data-sf="q" placeholder="Quantité" value="${esc(f.q || 1)}"></div><div class="btns"><button class="btn sec" id="sadd">Ajouter</button></div><div id="smsg" class="err"></div></div>`;
    h += stockPhotoHTML();
    h += `<div class="btns"><button class="btn" id="sgo" ${list.length ? "" : "disabled"}>Que puis-je fabriquer ?</button>${key() ? `<button class="btn sec" id="sia" ${list.length ? "" : "disabled"}>Idées de l'IA</button>` : ""}</div><div id="sres"></div>`;
    $app.innerHTML = h; bindStockComp(); document.querySelectorAll("[data-sfin]").forEach((x) => x.onchange = () => { const st = store.get("ac_stock_fin", {}), v = Number(String(x.value).replace(",", ".")) || 0; if (v > 0) st[x.dataset.sfin] = v; else delete st[x.dataset.sfin]; store.set("ac_stock_fin", st); });
    const rcFill = () => { const el = $("#rcRes"); if (!el) return; const sel = S.recup || []; if (!sel.length) { el.innerHTML = ""; return; }
      const mats = PLANNING.RECUP.filter((x) => sel.includes(x[0])), per = mats.map((m) => { const ks = m[2].split(" "), L = []; CAT.forEach((c, i) => { if (!["com", "pal", "fiche", "p3d", "tour2"].includes(c.src)) return; const H = N(c.g.titre + " " + (c.g.mots || "") + " " + (c.g.resume || "")); if (ks.some((k) => H.includes(k)) || (m[0] === "palettes" && c.src === "pal")) L.push(i); }); return L; });
      const seen = new Set(), top = []; for (let r2 = 0; top.length < 16 && r2 < 40; r2++) per.forEach((L) => { const i = L[r2]; if (i != null && !seen.has(i) && top.length < 16) { seen.add(i); top.push([i]); } });
      const sc = new Set(per.flat());
      el.innerHTML = top.length ? `<p class="muted">${sc.size} idée(s)${sc.size > 16 ? ", en voici 16" : ""} :</p>` + top.map(([i]) => { const c = CAT[i]; let th = ""; try { th = c.src === "com" ? PAL.rendu(COM.calc(c.id, {}).boxes, 140, 100) : c.src === "pal" ? PAL.rendu(PAL.calc(c.id, {}).boxes, 140, 100) : c.src === "p3d" ? PRINT3D.apercu(PRINT3D.calc(c.id, {}), 140, 100) : ""; } catch (e) { /* rien */ } return `<div class="match" data-li="${i}">${th || "<svg></svg>"}<div><b>${esc(c.g.titre)}</b><br><span class="muted">${esc(badges(c))}</span></div></div>`; }).join("") : `<p class="muted">Rien de précis pour l'instant : décris ton idée dans Créer.</p>`; bindLiens(); };
    $("#chGo").onclick = () => { const txt = $("#chT").value; store.set("ac_chutes", txt); const ch = PLANNING.lireChutes(txt), el = $("#chRes"); if (!ch.length) { el.innerHTML = `<p class="ko">Aucune chute lue : écris par exemple 600x300x18.</p>`; return; }
      el.innerHTML = `<p><span class="spin"></span>Recherche…</p>`;
      setTimeout(() => { const res = [];
        CAT.forEach((c, i) => { if (c.src !== "com") return; const g = c.g; if (g.params.some((d) => d.id === "structure" && false)) return;
          const essais = [{}, Object.fromEntries(g.params.filter((d) => d.min != null && d.type !== "select" && !/^(ep_l|la_l|lg_l)$/.test(d.id)).map((d) => [d.id, d.min]))];
          for (const pr of essais) { let r; try { r = COM.calc(c.id, pr); } catch (e) { continue; } if (!r.parts.length || r.parts.some((x) => x.mat === "metal" || (x.stock && COM.ST[x.stock] && COM.ST[x.stock].mat === "metal"))) break; const pl = PLANNING.caser(r.parts, ch); if (pl) { res.push({ i, pr, n: r.parts.reduce((a, x) => a + x.q, 0), pl }); break; } } });
        res.sort((a, b) => b.n - a.n);
        el.innerHTML = res.length ? `<p class="muted">${res.length} modèle(s) découpables dans tes chutes (aux cotes indiquées) :</p>` + res.slice(0, 20).map((x, j) => { const c = CAT[x.i], r = COM.calc(c.id, x.pr); return `<div class="match" data-chm="${j}">${PAL.rendu(r.boxes, 140, 100)}<div><b>${esc(c.g.titre)}</b><br><span class="muted">${x.n} pièce(s) · ${Object.keys(x.pr).length ? "en taille mini" : "taille standard"}</span><br><span class="muted" style="font-size:12px">${esc([...new Set(x.pl.map((q) => "chute " + (q.ci + 1)))].join(", "))}</span></div></div>`; }).join("") : `<p class="muted">Aucun modèle n'entre entièrement dans ces chutes. Ajoute d'autres chutes, ou regarde les petits objets (filtre « Petits objets ») et l'impression 3D.</p>`;
        el.querySelectorAll("[data-chm]").forEach((d) => d.onclick = () => { const x = res[Number(d.dataset.chm)]; S.view = "catalogue"; S.sel = CAT[x.i]; S.params = Object.assign({}, x.pr); render(); window.scrollTo(0, 0); }); }, 30); };
    document.querySelectorAll("[data-rc]").forEach((b) => b.onclick = () => { const k = b.dataset.rc; S.recup = (S.recup || []).includes(k) ? S.recup.filter((x) => x !== k) : (S.recup || []).concat(k); b.classList.toggle("on"); rcFill(); }); rcFill();
    const save = (l) => { store.set("ac_stock", l); STOCK.apply(l); S.sugg = null; renderStock(); };
    document.querySelectorAll("[data-sp]").forEach((b) => b.onclick = () => { const l = inv(); l[b.dataset.sp].q++; save(l); });
    document.querySelectorAll("[data-sm]").forEach((b) => b.onclick = () => { const l = inv(); if (l[b.dataset.sm].q > 1) l[b.dataset.sm].q--; save(l); });
    document.querySelectorAll("[data-sd]").forEach((b) => b.onclick = () => { const l = inv(); l.splice(Number(b.dataset.sd), 1); save(l); });
    document.querySelectorAll("[data-pr]").forEach((b) => b.onclick = () => { const l = inv(), n = Object.assign({}, STOCK.PRESETS[b.dataset.pr][1]); const ex = l.find((x) => STOCK.desc(x) === STOCK.desc(n)); if (ex) ex.q++; else l.push(n); save(l); });
    $("#st").onchange = (e) => { f.t = e.target.value; renderStock(); };
    document.querySelectorAll("[data-sf]").forEach((i) => i.oninput = () => { f[i.dataset.sf] = i.value; });
    $("#sadd").onclick = () => {
      const it = { t: f.t, q: Math.max(1, R(Number(f.q) || 1)) };
      T[f.t].champs.forEach(([k]) => { it[k] = R(Number(String(f[k] || "").replace(",", "."))); });
      if (f.t === "tube") it.e = it.w;
      if (!STOCK.valid(it)) { $("#smsg").textContent = "Renseigne toutes les dimensions en mm."; return; }
      const l = inv(); l.push(it); S.sf = { t: f.t, q: 1 }; save(l);
    };
    bindStockPhoto();
    $("#sgo").onclick = () => { $("#sres").innerHTML = `<p><span class="spin"></span>Calcul…</p>`; setTimeout(() => { S.sugg = STOCK.suggest(CAT, inv()); showSugg(); $("#sres").scrollIntoView({ behavior: "smooth" }); }, 30); };
    if ($("#sia")) $("#sia").onclick = idees;
    if (S.sugg) showSugg();
  }
  // ---------- stock par photo ----------
  const SP = { blob: null, url: null, busy: "", err: "", draft: null, coller: "" };
  const TYPEMAP = { planche: "planche", lame: "planche", tasseau: "carre", carrelet: "carre", chevron: "carre", carre: "carre", poteau: "carre", panneau: "panneau", contreplaque: "panneau", osb: "panneau", tube: "tube", palette: "palette" };
  const PROMPT_STOCK = `Voici une photo de mon stock de bois / matériaux de bricolage. Recense chaque type de pièce visible et estime ses dimensions en mm, en te calant sur les sections standard du commerce (planches 18/22/27 × 95/120/145, tasseaux 27×40 / 45×45, carrelets 70×70, chevrons 63×75, panneaux 2500×1220, palettes EUR 1200×800). Regroupe les pièces identiques.`;
  const FORMAT_LIGNES = `Réponds UNIQUEMENT par des lignes au format :\ntype;épaisseur;largeur;longueur;quantité\navec type = planche, tasseau, panneau, tube ou palette (pour une palette : palette;0;0;0;quantité ; pour un panneau : panneau;épaisseur;largeur;longueur;quantité ; pour un tube : tube;côté;côté;longueur;quantité). Pas d'autre texte.`;
  function parseLignes(t) {
    const out = [];
    String(t || "").split(/\n+/).forEach((l) => {
      const c = l.replace(/[`*]/g, "").split(/[;|\t]/).map((x) => x.trim()); if (c.length < 2) return;
      const ty = TYPEMAP[N(c[0]).replace(/[^a-z]/g, "")]; if (!ty) return;
      const n = c.slice(1).map((x) => R(Number(String(x).replace(",", ".").replace(/[^0-9.]/g, "")) || 0));
      const it = { t: ty, e: n[0], w: n[1], L: n[2], q: Math.max(1, n[3] || 1) };
      if (ty === "panneau") { it.W = n[1]; delete it.w; }
      if (ty === "tube") it.e = it.w = n[0] || n[1];
      if (ty === "palette") it.q = Math.max(1, n[3] || n[0] || 1);
      out.push(it);
    });
    return out;
  }
  function stockPhotoHTML() {
    const m = mode();
    let h = `<div class="panel"><h3 style="margin-top:0">Ajouter par photo</h3>`;
    if (!iaOn()) return "";
    if (m === "aucun" || !m || (m === "cle" && !key())) return h + `<p class="muted">Choisis comment utiliser l'IA (compte d'assistant IA ou clé API) dans Réglages. Sinon, ajoute ton stock à la main ci-dessus.</p></div>`;
    h += `<p class="muted">Photographie ton tas de bois (pose un mètre déplié dessus pour l'échelle). L'IA estime les sections, longueurs et quantités, <b>puis tu vérifies et corriges avant d'ajouter</b>.</p>`;
    h += `<div class="photo">${SP.url ? `<img src="${SP.url}" alt="">` : ""}<div class="btns" style="justify-content:center"><button class="btn sec" id="spcam">Prendre une photo</button><button class="btn sec" id="spgal">Galerie</button></div></div><input type="file" id="spfc" accept="image/*" capture="environment" hidden><input type="file" id="spfg" accept="image/*" hidden>`;
    if (m === "cle") h += `<div class="btns"><button class="btn" id="spgo" ${SP.blob && !SP.busy ? "" : "disabled"}>Analyser la photo</button></div>`;
    else h += `<div class="btns"><button class="btn" id="spcl" ${SP.blob ? "" : "disabled"}>Envoyer à l'IA</button></div><p class="muted">Puis copie la réponse de l'IA et colle-la ici :</p><textarea id="spcol" rows="4" placeholder="planche;27;145;2400;6&#10;tasseau;45;45;2400;4">${esc(SP.coller)}</textarea><div class="btns"><button class="btn sec" id="splire">Lire la réponse</button></div>`;
    if (SP.busy) h += `<p><span class="spin"></span>${esc(SP.busy)}</p>`;
    if (SP.err) h += `<p class="err">${esc(SP.err)}</p>`;
    if (SP.draft) {
      const T = STOCK.TYPES;
      h += `<h4>À vérifier (${SP.draft.length})</h4><p class="muted">Corrige les valeurs estimées, décoche ce qui est faux.</p>`;
      SP.draft.forEach((it, i) => {
        const ch = T[it.t].champs;
        h += `<div class="panel" style="padding:8px;margin:6px 0"><label><input type="checkbox" data-dk="${i}" ${it.ok === false ? "" : "checked"}> <b>${esc(T[it.t].label)}</b>${it.conf ? ` <span class="muted">(confiance ${esc(it.conf)})</span>` : ""}</label><div class="sform">${ch.map(([k, lab]) => `<input inputmode="numeric" data-dv="${i}" data-dkey="${k}" placeholder="${esc(lab)}" value="${esc(it[k] || "")}">`).join("")}<input inputmode="numeric" data-dv="${i}" data-dkey="q" placeholder="Quantité" value="${esc(it.q)}"></div>${it.rem ? `<p class="muted">${esc(it.rem)}</p>` : ""}</div>`;
      });
      h += `<div class="btns"><button class="btn" id="spok">Valider et ajouter au stock</button><button class="btn sec" id="spno">Annuler</button></div>`;
    }
    return h + `</div>`;
  }
  function bindStockPhoto() {
    const pick = async (inp) => { const f = inp.files[0]; if (!f) return; SP.blob = await toJpeg(f, 1600); if (SP.url) URL.revokeObjectURL(SP.url); SP.url = URL.createObjectURL(SP.blob); SP.draft = null; SP.err = ""; renderStock(); };
    if ($("#spcam")) { $("#spcam").onclick = () => $("#spfc").click(); $("#spgal").onclick = () => $("#spfg").click(); $("#spfc").onchange = () => pick($("#spfc")); $("#spfg").onchange = () => pick($("#spfg")); }
    if ($("#spgo")) $("#spgo").onclick = async () => {
      SP.busy = "Analyse du stock…"; SP.err = ""; renderStock();
      try {
        const j = await claude(PROMPT_STOCK + `\nRenvoie {"items":[{"type":"planche|tasseau|panneau|tube|palette","epaisseur":0,"largeur":0,"longueur":0,"quantite":1,"confiance":"haute|moyenne|faible","remarque":"ce qui est incertain"}]}`, SP.blob, 2500);
        SP.draft = (j.items || []).map((x) => { const t = TYPEMAP[N(x.type).replace(/[^a-z]/g, "")] || "planche", it = { t, e: R(+x.epaisseur || 0), w: R(+x.largeur || 0), L: R(+x.longueur || 0), q: Math.max(1, R(+x.quantite || 1)), conf: x.confiance, rem: x.remarque }; if (t === "panneau") { it.W = it.w; } if (t === "tube") it.e = it.w = it.w || it.e; return it; });
        if (!SP.draft.length) SP.err = "Rien de reconnu sur la photo.";
      } catch (e) { SP.err = e.message || String(e); }
      SP.busy = ""; renderStock();
    };
    if ($("#spcl")) $("#spcl").onclick = () => envoyerClaude({ blob: SP.blob, desc: "", mats: [], infos: "", texte: PROMPT_STOCK + "\n" + FORMAT_LIGNES }, $("#smsg"));
    if ($("#spcol")) $("#spcol").oninput = (e) => { SP.coller = e.target.value; };
    if ($("#splire")) $("#splire").onclick = () => { SP.draft = parseLignes(SP.coller); SP.err = SP.draft.length ? "" : "Je n'ai pas reconnu de lignes au format type;épaisseur;largeur;longueur;quantité."; renderStock(); };
    document.querySelectorAll("[data-dk]").forEach((c) => c.onchange = () => { SP.draft[c.dataset.dk].ok = c.checked; });
    document.querySelectorAll("[data-dv]").forEach((i) => i.oninput = () => { SP.draft[i.dataset.dv][i.dataset.dkey] = i.value; });
    if ($("#spno")) $("#spno").onclick = () => { SP.draft = null; renderStock(); };
    if ($("#spok")) $("#spok").onclick = () => {
      const l = inv(); let n = 0, bad = 0;
      SP.draft.filter((it) => it.ok !== false).forEach((it) => {
        const o = { t: it.t, q: Math.max(1, R(Number(it.q) || 1)) };
        STOCK.TYPES[it.t].champs.forEach(([k]) => { o[k] = R(Number(String(it[k]).replace(",", ".")) || 0); });
        if (o.t === "tube") o.e = o.w;
        if (STOCK.valid(o)) { const ex = l.find((x) => STOCK.desc(x) === STOCK.desc(o)); if (ex) ex.q += o.q; else l.push(o); n++; } else bad++;
      });
      SP.draft = null; SP.err = bad ? `${bad} ligne(s) incomplète(s) ignorée(s).` : ""; store.set("ac_stock", l); STOCK.apply(l); S.sugg = null; renderStock();
      if ($("#smsg")) $("#smsg").textContent = `${n} élément(s) ajouté(s) au stock.`;
    };
  }

  function showSugg() {
    const el = $("#sres"); if (!el) return;
    const L = S.sugg || [];
    if (!L.length) { el.innerHTML = `<p class="muted">Aucun modèle ne correspond vraiment. Ajoute d'autres matériaux${key() ? ", ou essaie « Idées de l'IA »" : ""}.</p>`; return; }
    const full = L.filter((x) => x.ev.cov >= 0.98).length;
    let h = `<h3>${full} projet(s) faisable(s) uniquement avec ton stock · ${L.length - full} en complétant</h3>`;
    L.slice(0, 30).forEach((x, k) => {
      const d = x.c.g.params.filter((p) => p.type !== "select" && p.unit !== "").slice(0, 3).map((p) => x.r.p[p.id]).join(" × ");
      h += `<div class="sres" data-sg="${k}">${PAL.rendu(x.r.boxes, 220, 160)}<div style="flex:1"><h4>${esc(x.c.g.titre)}</h4><span class="muted">${esc(d)} mm</span><div class="cov"><i style="width:${R(x.ev.cov * 100)}%"></i></div><span class="muted">${x.ev.cov >= 0.98 ? "<b>100 % ton stock</b>" : `${R(x.ev.cov * 100)} % ton stock · à acheter ≈ ${x.ev.budget || "?"} €`}</span></div></div>`;
    });
    el.innerHTML = h;
    el.querySelectorAll("[data-sg]").forEach((d) => d.onclick = () => { const x = L[Number(d.dataset.sg)]; S.view = "catalogue"; S.sel = x.c; S.params = Object.assign({}, x.params); S.fromStock = true; render(); window.scrollTo(0, 0); });
  }
  async function idees() {
    const el = $("#sres"); el.innerHTML = `<p><span class="spin"></span>L'IA réfléchit à des idées…</p>`;
    try {
      const j = await claude(`Voici le stock de matériaux d'un bricoleur (dimensions en mm) :\n${inv().map((i) => "- " + i.q + " × " + STOCK.desc(i)).join("\n")}\nPropose 6 idées variées de meubles, rangements, objets ou accessoires à fabriquer en utilisant au maximum ce stock (cotes adaptées aux planches pour limiter les coupes). Renvoie {"idees":[{"titre":"","description":"2 phrases avec cotes hors tout","utilise":"ce qui est pris dans le stock","a_acheter":"ce qu'il faut acheter en plus, ou rien"}]}`, null, 3000);
      el.innerHTML = `<h3>Idées de l'IA</h3>` + (j.idees || []).map((x, k) => `<div class="panel"><h4 style="margin-top:0">${esc(x.titre)}</h4><p>${esc(x.description)}</p><p class="muted"><b>Stock :</b> ${esc(x.utilise)}<br><b>À acheter :</b> ${esc(x.a_acheter)}</p><button class="btn sec" data-id="${k}">Créer la fiche complète</button></div>`).join("");
      el.querySelectorAll("[data-id]").forEach((b) => b.onclick = () => { const x = j.idees[Number(b.dataset.id)]; Object.assign(S.cr, { desc: `${x.titre} : ${x.description}`, infos: `À fabriquer avec mon stock : ${inv().map((i) => i.q + " × " + STOCK.desc(i)).join(" ; ")}. ${x.a_acheter ? "À acheter : " + x.a_acheter : ""}`, analyse: null, result: null }); S.view = "creer"; render(); window.scrollTo(0, 0); });
    } catch (e) { el.innerHTML = `<p class="err">${esc(e.message || e)}</p>`; }
  }

  // une vignette cotée par pièce différente
  function piecesHTML(r) {
    const ps = r.parts.filter((p) => p.mat !== "resine").slice(0, 48); if (!ps.length) return "";
    const fig = (p) => { const k = Math.min(200 / p.L, 60 / Math.max(p.l, 1)), w = Math.max(6, p.L * k), hh = Math.max(4, p.l * k), x = (260 - w) / 2;
      return `<figure><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 110"><rect x="${x.toFixed(1)}" y="${(50 - hh / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" fill="#ead2a8" stroke="#5a4326" stroke-width="1"/><text x="130" y="${(46 - hh / 2).toFixed(1)}" font-size="11" text-anchor="middle" fill="#8a3b12">${p.L}</text><text x="${(x + w + 4).toFixed(1)}" y="54" font-size="11" fill="#8a3b12">${p.l}</text><text x="4" y="100" font-size="10.5" fill="#333">ép. ${p.e} mm · × ${p.q}</text></svg><figcaption><b>${esc(p.nom)}</b></figcaption></figure>`; };
    return `<h3>Pièces à fabriquer</h3><p class="muted">Une vignette par pièce différente (longueur × largeur, épaisseur, quantité).</p><div class="pgrid">${ps.map(fig).join("")}</div>`;
  }
  function montageSteps(r) {
    const names = [...new Set(r.boxes.filter((b) => !b.deco).map((b) => b.nom))];
    let steps = r.montage ? r.montage.map((m) => [m[0], m[1].filter((n) => names.includes(n))]).filter((m) => m[1].length) : null;
    if (!steps) { const zmin = (n) => Math.min(...r.boxes.filter((b) => b.nom === n).map((b) => b.z)); names.sort((a, b) => zmin(a) - zmin(b)); const k = Math.min(5, names.length), per = Math.ceil(names.length / k); steps = []; for (let i = 0; i < names.length; i += per) steps.push(["Étape " + (steps.length + 1), names.slice(i, i + per)]); }
    const used = new Set(steps.flatMap((m) => m[1])), left = names.filter((n) => !used.has(n));
    if (left.length && steps.length) steps[steps.length - 1][1].push(...left);
    const deco = [...new Set(r.boxes.filter((b) => b.deco).map((b) => b.nom))]; if (deco.length && steps.length) steps[steps.length - 1][1].push(...deco);
    return steps;
  }
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("#entIcs"); if (!b || !S.sel) return; const r = calcSel(), en = PLANNING.entretien(r), t = r.g.titre.split(" (")[0];
    const ev = en.map((x) => ({ date: PLANNING.prochaine(x.mois), label: x.quoi, titre: "Entretien : " + t + " — " + x.quand.toLowerCase(), rrule: x.rrule, h: 1, heure: 10 }));
    ev.forEach((x, i) => planifNotif(900000 + ((hashStr(t) + i) % 90000), new Date(x.date + "T10:00:00").getTime(), "Entretien : " + t));
    dlFile("entretien_" + t.replace(/[^\wÀ-ÿ]+/g, "_") + ".ics", PLANNING.ics(t, ev), "text/calendar", $("#msg")); });
  function hashStr(t) { let h = 0; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
  function planningUI(r) {
    const est = estime(r), t = r.g.titre.split(" (")[0], dem = new Date(); dem.setDate(dem.getDate() + 1);
    const ov = document.createElement("div"); ov.id = "plan_ov"; ov.style.cssText = "position:fixed;inset:0;background:#fffdf8;z-index:999;overflow:auto;padding:14px 16px 80px";
    const JN = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
    ov.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:19px">Planifier : ${esc(t)}</b><button class="btn" id="plX">Fermer</button></div>
      <p class="muted">Temps estimé ${esc(est ? est.txt : "?")} (${esc(est ? est.niv : "")}), hors séchage.</p>
      <div class="sform"><label>Début</label><input type="date" id="plD" value="${PLANNING.ymd(dem)}"><label>Heures par séance</label><input type="number" id="plH" value="3" min="1" max="10"></div>
      <p style="margin:8px 0 4px">Jours où je peux bricoler :</p><div class="chips">${JN.map((j, i) => `<button class="chip ${i === 0 || i === 6 ? "on" : ""}" data-j="${i}">${j}</button>`).join("")}</div>
      <div id="plL"></div><div class="btns"><button class="btn" id="plS">Enregistrer + rappels</button><button class="btn sec" id="plI">Exporter vers mon agenda (.ics)</button></div><div id="plM" class="muted"></div>`;
    document.body.appendChild(ov);
    let ses = [];
    const go = () => { const jours = [...ov.querySelectorAll("[data-j].on")].map((b) => Number(b.dataset.j)); if (!jours.length) { $("#plL").innerHTML = `<p class="ko">Choisis au moins un jour.</p>`; return; }
      ses = PLANNING.planifier(r, est, $("#plD").value, jours, Number($("#plH").value) || 3);
      $("#plL").innerHTML = `<h3>${ses.length} séance(s), fin prévue ${esc(PLANNING.fr(new Date(ses[ses.length - 1].date + "T12:00:00")))}</h3><ol>${ses.map((x) => `<li><b>${esc(PLANNING.fr(new Date(x.date + "T12:00:00")))}</b> — ${esc(x.label)} (≈ ${String(x.h).replace(".", ",")} h)</li>`).join("")}</ol>`; };
    ov.querySelectorAll("[data-j]").forEach((b) => b.onclick = () => { b.classList.toggle("on"); go(); }); $("#plD").onchange = go; $("#plH").oninput = go; go();
    ovOpen(ov, () => ov.remove()); $("#plX").onclick = () => ovClose(ov);
    $("#plI").onclick = () => dlFile("planning_" + t.replace(/[^\wÀ-ÿ]+/g, "_") + ".ics", PLANNING.ics(t, ses), "text/calendar", $("#plM"));
    $("#plS").onclick = () => { const L = store.get("ac_planning", []).filter((x) => x.titre !== t); L.push({ titre: t, src: S.sel && S.sel.src, id: S.sel && S.sel.id, params: Object.assign({}, S.params), ses }); store.set("ac_planning", L);
      ses.forEach((x, i) => planifNotif(800000 + ((hashStr(t) + i) % 90000), new Date(x.date + "T09:00:00").getTime(), t + " : " + x.label)); $("#plM").textContent = "Planning enregistré (onglet Projets)" + (LNot() ? " et rappels programmés à 9 h." : "."); };
  }
  function planningsHTML() { const L = store.get("ac_planning", []); if (!L.length) return ""; const auj = PLANNING.ymd(new Date());
    return `<div class="panel"><h3 style="margin-top:0">Mes plannings</h3>${L.map((p, i) => { const fut = p.ses.filter((x) => x.date >= auj), nx = fut[0]; return `<div style="border-bottom:1px solid #eee;padding:6px 0"><b>${esc(p.titre)}</b> — ${nx ? `prochaine séance <b>${esc(PLANNING.fr(new Date(nx.date + "T12:00:00")))}</b> : ${esc(nx.label)} (${fut.length} restante(s))` : '<span class="ok">terminé</span>'} <button class="btn sec" style="padding:2px 8px" data-pld="${i}">Supprimer</button></div>`; }).join("")}</div>`; }
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("#a4dl"); if (!b || !S.sel) return; const r = calcSel(); try { PDFX.tuiles(r.g.plan2d(r.p).svg, r.g.titre.split(" (")[0], $("#msg") || b.parentNode); } catch (er) { /* rien */ } });
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("#v3dm"); if (!b || !S.sel || !window.VIEW3D) return; const r = calcSel(); VIEW3D.open({ titre: S.sel.g.titre, boxes: r.boxes.filter((x) => !x.cache), steps: montageSteps(Object.assign({}, r, { boxes: r.boxes.filter((x) => !x.cache) })) }); });
  function montageHTML(r) {
    const names = [...new Set(r.boxes.filter((b) => !b.deco).map((b) => b.nom))];
    let steps = r.montage ? r.montage.map((m) => [m[0], m[1].filter((n) => names.includes(n))]).filter((m) => m[1].length) : null;
    if (!steps) { const zmin = (n) => Math.min(...r.boxes.filter((b) => b.nom === n).map((b) => b.z)); names.sort((a, b) => zmin(a) - zmin(b)); const k = Math.min(5, names.length), per = Math.ceil(names.length / k); steps = []; for (let i = 0; i < names.length; i += per) { const grp = names.slice(i, i + per); steps.push([grp.join(", "), grp]); } }
    const used = new Set(steps.flatMap((m) => m[1])), left = names.filter((n) => !used.has(n));
    if (left.length && steps.length) steps[steps.length - 1][1].push(...left);
    if (steps.length < 2) return "";
    const done = new Set();
    let h = `<h3>Plan de montage</h3><p class="muted">Ordre d'assemblage : en orange, les pièces à poser à chaque étape.</p><div class="mgrid">`;
    steps.forEach((m, i) => {
      const cur = new Set(m[1]);
      const bx = r.boxes.map((b) => Object.assign({}, b, { hl: b.deco ? (i === steps.length - 1 ? "old" : "hide") : cur.has(b.nom) ? "new" : done.has(b.nom) ? "old" : "hide" }));
      h += `<figure>${PAL.iso(bx, 320, 220)}<figcaption><b>${i + 1}.</b> ${esc(m[0])}</figcaption></figure>`;
      m[1].forEach((n) => done.add(n));
    });
    return h + `</div>`;
  }

  async function renderDetail() {
    if (S.sel && S.sel.id && S.sel.src !== "tour") { const k0 = keyOf(S.sel), h0 = hist().filter((x) => x !== k0); h0.unshift(k0); store.set("ac_hist", h0.slice(0, 30)); }
    if (S.sel.src === "tour") return renderTour();
    if (S.sel.src === "fiche") return renderFiche(S.sel.g);
    if (S.sel.src === "jardin") return renderJardin(S.sel.id);
    if (S.sel.src === "calc") return renderCalc(S.sel.g);
    if (S.sel.src === "p3d") return renderP3D(S.sel.g);
    if (S.sel.src === "stlview") return renderStlView();
    if (S.sel.src === "elec") return S.sel.id === "e_guide" ? renderElecGuide() : S.sel.id === "e_guide_carte" ? renderGuideCarte() : S.sel.id === "e_guide_prog" ? renderGuideProg() : S.sel.id === "e_autonomie" ? renderAutonomie() : renderElec(S.sel.g);
    if (S.sel.src === "tour2") return renderTour2();
    if (S.sel.src === "config") { if (window.CONFIG) CONFIG.aller(S.sel.id.split(":")[1]); S.sel = null; NAV.sub = false; S.view = "config"; render(); window.scrollTo(0, 0); return; }
    if (S.sel.src === "distil") { const [m, id] = S.sel.id.split(":"); if (m === "edv" || m === "liq") { const d = store.get("ac_distil", {}); store.set("ac_distil", Object.assign(d, { sec: "calc", mode: m, [m === "edv" ? "fruit" : "liq"]: id })); } S.sel = null; NAV.sub = false; S.view = "distillerie"; render(); window.scrollTo(0, 0); return; }
    const r = calcSel();
    const hid = r.g.params.filter((d) => sansEffet(r.g, r.p, d)).map((d) => d.label.toLowerCase());
    let h = `<button class="back">← Catalogue</button><div class="hero noprint" id="hero">${heroHTML(r)}</div><div class="det"><div><div class="panel"><h3 style="margin-top:0">Dimensions et options</h3>${paramsHTML(r.g, r.p)}${hid.length ? `<p class="muted">Sans effet avec ces réglages (masqué) : ${esc(hid.join(", "))}.</p>` : ""}</div><div class="btns"><button class="btn" id="save">Enregistrer dans mes projets</button><button class="btn sec" id="pdf">PDF (plans, pièces, découpe)</button><button class="btn sec" id="exp">Exporter HTML</button><button class="btn sec" id="modeAt">Mode atelier</button><button class="btn sec" id="courses">Courses par rayon</button><button class="btn sec" id="coupe">Ordre de découpe</button><button class="btn sec" id="cmpAdd">Comparer</button><button class="btn sec" id="plansP">Plans des pièces (PDF)</button><button class="btn sec" id="plan">Planifier</button><button class="btn sec" id="fav">${favs().includes(keyOf(S.sel)) ? "★ Favori" : "☆ Favori"}</button></div><div id="msg" class="muted"></div>${notesHTML(keyOf(S.sel), true)}${persoHTML()}</div><div class="panel" id="fiche">${ficheCatalogue(r)}</div></div>`;
    $app.innerHTML = h;
    $(".back").onclick = () => { S.sel = null; render(); };
    const bindAlt = () => document.querySelectorAll("[data-alt]").forEach((a) => a.onclick = (e) => { e.preventDefault(); S.sel = CAT.find((c) => c.src === "com" && c.id === a.dataset.alt); S.params = {}; render(); window.scrollTo(0, 0); });
    bindAlt(); bindLiens();
    { const k = keyOf(S.sel); bindNotes(k, () => calcSel().p, (p) => { if (p) S.params = p; renderDetail(); }); }
    const memoAuto = (nom) => { try { memoReglage(keyOf(S.sel), calcSel().p, nom, true); } catch (e) { /* rien */ } };
    const upd = (id, v, isSel) => { S.params[id] = isSel ? v : Number(v); const r2 = calcSel(); $("#fiche").innerHTML = ficheCatalogue(r2); if ($("#hero")) $("#hero").innerHTML = heroHTML(r2); bindLiens(); setTimeout(() => { const b = $("#svgdl"); if (b) b.onclick = () => { const r3 = calcSel(), pl = r3.g.plan2d(r3.p); dlFile(r3.g.titre.split(" (")[0].replace(/[^\wÀ-ÿ -]/g, "").trim().replace(/\s+/g, "_") + ".svg", '<?xml version="1.0" encoding="UTF-8"?>\n' + pl.svg, "image/svg+xml", $("#msg")); }; }, 0); const shown = (r2.raw || r2.p)[id]; document.querySelectorAll(`[data-p="${id}"],[data-n="${id}"]`).forEach((i) => { if (String(i.value) !== String(shown)) i.value = shown; }); };
    document.querySelectorAll("[data-p]").forEach((i) => i.oninput = () => upd(i.dataset.p, i.value));
    document.querySelectorAll("[data-n]").forEach((i) => i.onchange = () => upd(i.dataset.n, i.value));
    document.querySelectorAll("[data-t]").forEach((i) => i.onchange = () => { S.params[i.dataset.t] = i.value; const y = window.scrollY; renderDetail().then(() => window.scrollTo(0, y)); });
    document.querySelectorAll("[data-s]").forEach((i) => i.onchange = () => { if (true) { S.params[i.dataset.s] = i.value; const y = window.scrollY; renderDetail().then(() => window.scrollTo(0, y)); return; } upd(i.dataset.s, i.value, true); });
    $("#save").onclick = () => { const r2 = calcSel(); memoAuto("Projet enregistré"); saveProjet({ type: "catalogue", src: S.sel.src, id: S.sel.id, params: Object.assign({}, r2.p), titre: r2.g.titre }, $("#msg")); };
    $("#exp").onclick = () => { const r2 = calcSel(); exporter(r2.g.titre, ficheCatalogue(r2), $("#msg")); };
    $("#modeAt").onclick = () => { const r2 = calcSel(); memoAuto("Mode atelier"); modeAtelier(r2.g.titre, sectionsCatalogue(r2), S.sel.src + ":" + S.sel.id + ":" + JSON.stringify(r2.p)); };
    if ($("#plan")) $("#plan").onclick = () => planningUI(calcSel());
    if ($("#plansP")) $("#plansP").onclick = () => { const r2 = calcSel(), host = document.createElement("div"); host.style.cssText = "position:absolute;left:-10000px;top:0;width:800px"; host.innerHTML = `<p class="lead">${esc(r2.g.titre)} — une vue cotée par pièce (dessus et chant). Cotes en mm.</p>` + plansPieces(r2); document.body.appendChild(host); PDFX.exportPDF("Plans des pièces — " + r2.g.titre.split(" (")[0], host, $("#msg")).finally(() => host.remove()); };
    if ($("#fav")) $("#fav").onclick = () => { const k2 = keyOf(S.sel), f = favs(), i = f.indexOf(k2); if (i >= 0) f.splice(i, 1); else f.unshift(k2); store.set("ac_fav", f); $("#fav").textContent = i >= 0 ? "☆ Favori" : "★ Favori"; };
    if ($("#cmpAdd")) $("#cmpAdd").onclick = () => { S.cmp = (S.cmp || []).filter((x) => !(x.id === S.sel.id && x.src === S.sel.src)); S.cmp.push({ src: S.sel.src, id: S.sel.id, params: Object.assign({}, S.params) }); if (S.cmp.length > 3) S.cmp.shift(); $("#msg").innerHTML = `Ajouté au comparateur (${S.cmp.length}/3). ${S.cmp.length > 1 ? '<a href="#" id="cmpGo">Comparer maintenant</a>' : "Ouvre un autre modèle et ajoute-le aussi."}`; const g2 = $("#cmpGo"); if (g2) g2.onclick = (e) => { e.preventDefault(); comparer(); }; };
    if ($("#courses")) $("#courses").onclick = () => { const r2 = calcSel(), sc = coursesSections(r2); if (sc.length) modeAtelier("Courses — " + r2.g.titre, sc, "courses:" + S.sel.id + ":" + JSON.stringify(r2.p)); };
    if ($("#coupe")) $("#coupe").onclick = () => { const r2 = calcSel(), sc = coupeSections(r2); if (sc.length) modeAtelier("Découpe — " + r2.g.titre, sc, "coupe:" + S.sel.id + ":" + JSON.stringify(r2.p)); else $("#msg").textContent = "Pas de découpe calculée pour ce modèle."; };
    $("#pdf").onclick = () => { memoAuto("PDF"); PDFX.exportPDF(calcSel().g.titre, $("#fiche"), $("#msg")); };
    bindPerso(r.g.titre, r.g.resume);
    const bindSvg = () => { const b = $("#svgdl"); if (b) b.onclick = () => { const r2 = calcSel(), pl = r2.g.plan2d(r2.p); dlFile((r2.g.titre.split(" (")[0]).replace(/[^\wÀ-ÿ -]/g, "").trim().replace(/\s+/g, "_") + ".svg", '<?xml version="1.0" encoding="UTF-8"?>\n' + pl.svg, "image/svg+xml", $("#msg")); }; };
    bindSvg(); const _upd0 = upd; 
  }

  // bloc « Personnaliser » commun à toutes les fiches : modifications libres envoyées à l'onglet Créer (IA)
  function persoHTML() { if (!iaOn()) return ""; return `<div class="panel noprint" style="background:#f2f7ee"><h3 style="margin-top:0">Personnaliser davantage</h3><p class="muted">Ce que les réglages ne permettent pas (forme, ajout d'un tiroir, autre usage, autre matériau…) : décris-le, l'IA reprend ce modèle et l'adapte.</p><textarea id="persoTxt" rows="2" placeholder="Ex. : ajouter un dossier, pieds en compas, version pour 2 enfants, assise rembourrée…"></textarea><div class="btns"><button class="btn sec" id="persoGo">Adapter ce modèle</button></div></div>`; }
  function bindPerso(titre, resume) { const b = $("#persoGo"); if (!b) return; b.onclick = () => { const t = ($("#persoTxt").value || "").trim(); const tags = [...document.querySelectorAll("#fiche .tag")].map((x) => x.textContent).join(" ; "); Object.assign(S.cr, { desc: `${titre} — ${t || "version personnalisée"}`, infos: `Modèle de départ : ${titre} (${resume}). Réglages actuels : ${tags || "standard"}.`, analyse: null, result: null }); S.view = "creer"; S.sel = null; render(); window.scrollTo(0, 0); }; }
  function lienCards(ids, titre) {
    const cs = [...new Set(ids || [])].map((id) => CAT.findIndex((c) => c.src === "com" && c.id === id)).filter((i) => i >= 0);
    if (!cs.length) return "";
    return `<h3>${esc(titre || "Modèles à fabriquer (plans calculés)")}</h3>` + cs.map((i) => { const r = COM.calc(CAT[i].id, {}); return `<div class="match" data-li="${i}">${PAL.rendu(r.boxes, 140, 100)}<div><b>${esc(CAT[i].g.titre)}</b><br><span class="muted">${esc(CAT[i].g.resume)}</span></div></div>`; }).join("");
  }
  function bindLiens() { document.querySelectorAll("[data-li],[data-fi]").forEach((d) => d.onclick = (ev) => { ev.preventDefault(); const nv = CAT[Number(d.dataset.li != null ? d.dataset.li : d.dataset.fi)]; if (S.sel && S.view === "catalogue" && nv !== S.sel) { NAV.pile.push(S.sel); navPush(); } S.view = "catalogue"; S.sel = nv; S.params = {}; render(); window.scrollTo(0, 0); }); }
  function pageShell(title, body) {
    if (S.sel && ["fiche", "elec", "tour2"].includes(S.sel.src) && !/^e_(guide|autonomie)/.test(S.sel.id || "") && /<p class="lead">/.test(body)) { const i = body.indexOf("</p>", body.indexOf('<p class="lead">')) + 4; body = body.slice(0, i) + ytLien(title, S.sel.src) + body.slice(i); }
    $app.innerHTML = `<button class="back">← Catalogue</button><div class="panel" id="fiche">${body}</div><div class="btns"><button class="btn" id="pdf">PDF</button>${S.sel && S.sel.src === "fiche" && (S.sel.g.etapes || []).length ? `<button class="btn sec" id="modeAt">Mode atelier</button>` : ""}</div><div id="msg" class="muted"></div>${S.sel && S.sel.id ? notesHTML(keyOf(S.sel), S.sel.src === "calc" || S.sel.src === "p3d") : ""}${S.sel && S.sel.src === "fiche" ? persoHTML() : ""}`;
    $(".back").onclick = () => { S.sel = null; render(); };
    if (S.sel && S.sel.src === "fiche") bindPerso(S.sel.g.titre, S.sel.g.resume);
    if ($("#modeAt")) { const f = S.sel.g; $("#modeAt").onclick = () => modeAtelier(f.titre, [{ t: "Matériel", items: (f.materiel || []).concat(f.outils || []) }, { t: "Étapes", items: f.etapes || [] }], "fiche:" + f.id); }
    const avecP = S.sel && (S.sel.src === "calc" || S.sel.src === "p3d"), pAct = () => { const o = {}; (S.sel.g.champs || S.sel.g.params || []).forEach((f) => { o[f.id] = S.params[f.id] != null ? S.params[f.id] : f.def; }); return o; };
    $("#pdf").onclick = () => { if (avecP) memoReglage(keyOf(S.sel), pAct(), "PDF", true); PDFX.exportPDF(title, $("#fiche"), $("#msg")); };
    if (S.sel && S.sel.id) bindNotes(keyOf(S.sel), pAct, (p) => { if (p) S.params = p; renderDetail(); });
    bindLiens();
  }
  function renderFiche(f) {
    const li = (a) => a && a.length ? `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
    let h = `<div class="muted">${esc(f.cat)}</div><h2>${esc(f.titre)}</h2><p class="lead">${esc(f.resume)}</p>${f.ill ? `<div class="views">${PAL.rendu(f.ill, 640, 300, { fond: true })}</div><p class="muted">Rendu simplifié (volumes) pour se faire une idée ; les cotes sont dans le texte.</p>` : ""}<p>${["niveau", "temps", "cout"].filter((k) => f[k]).map((k) => `<span class="tag">${esc({ niveau: "Niveau", temps: "Temps", cout: "Coût" }[k])} : ${k === "niveau" && etoilesFiche(f) ? ETOILES(etoilesFiche(f)) + " " : ""}${esc(f[k])}</span>`).join("")}</p>`;
    if (f.materiel && f.materiel.length) h += `<h3>Matériel et matériaux</h3>` + li(f.materiel);
    if (f.outils && f.outils.length) h += `<h3>Outils</h3>` + li(f.outils);
    if (f.etapes && f.etapes.length) h += `<h3>Étapes</h3><ol>${f.etapes.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`;
    if (f.html && MA && MA.HTML[f.html]) h += MA.HTML[f.html]();
    if (f.securite && f.securite.length) h += `<div class="warn"><b>Sécurité</b>${li(f.securite)}</div>`;
    if (f.astuce) h += `<div class="note"><b>Astuce :</b> ${esc(f.astuce)}</div>`;
    const OF = window.OUTILS_FAB, auto = OF ? OF.outilsPour([f.titre, f.resume, f.mots, (f.materiel || []).join(" "), (f.outils || []).join(" "), (f.etapes || []).join(" ")].join(" "), "").filter((id) => !(f.liens || []).includes(id)) : [];
    h += lienCards(f.liens);
    if (f.id !== "o_actions") h += lienCards(auto, "Outils que tu peux fabriquer pour ça");
    const fv = (f.voir || []).map((id) => CAT.findIndex((c) => c.src === "fiche" && c.id === id)).filter((i) => i >= 0);
    if (fv.length) h += `<h3>Voir aussi</h3><ul class="noprint">${fv.map((i) => `<li><a href="#" data-fi="${i}">${esc(CAT[i].g.titre)}</a></li>`).join("")}</ul>`;
    pageShell(f.titre, h);
    if (f.cat === "Entretien écolo" && (f.materiel || []).length && f.id !== "ent_guide") { const b = document.createElement("button"); b.className = "btn sec"; b.textContent = "Étiquettes de flacon (PDF)"; document.querySelector(".btns").appendChild(b);
      b.onclick = () => { const host = document.createElement("div"), d = new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" }), nom = f.titre.split(" (")[0], ingr = (f.materiel || []).slice(0, 4).map((x) => x.split(" (")[0]).join(" · ");
        host.style.cssText = "position:absolute;left:-10000px;top:0;width:760px;background:#fff;display:grid;grid-template-columns:1fr 1fr;gap:10px";
        host.innerHTML = Array.from({ length: 8 }, () => `<div style="border:1.5px solid #2f8a7a;border-radius:10px;padding:10px;height:150px;box-sizing:border-box;font-family:sans-serif;display:flex;flex-direction:column;justify-content:space-between"><div style="font-size:16px;font-weight:bold;color:#2f8a7a">${esc(nom)}</div><div style="font-size:9.5px;color:#444;line-height:1.25">${esc(ingr.slice(0, 260))}</div><div style="display:flex;justify-content:space-between;font-size:11px"><b>Ne pas avaler · hors de portée des enfants</b><span>${esc(d)}</span></div></div>`).join("");
        document.body.appendChild(host); PDFX.exportPDF("Étiquettes — " + nom, host, $("#msg")).finally(() => host.remove()); }; }
    if (window.LEDCALC) window.LEDCALC();
  }
  // ---------- impression 3D ----------
  function renderP3D(it) {
    const v = S.params || {}, P3 = window.PRINT3D;
    const champs = it.params.map((f) => `<label style="font-size:13px">${esc(f.label)}${f.type === "select" || f.type === "text" ? "" : " (mm)".replace("(mm)", /nombre|cases/i.test(f.label) ? "" : f.id === "a" ? "(°)" : "(mm)")}</label>` + (f.type === "text" ? `<input data-pp="${f.id}" type="text" maxlength="24" value="${esc(v[f.id] != null ? v[f.id] : f.def)}">` : f.type === "select" ? `<select data-pp="${f.id}">${f.options.map((o) => `<option value="${esc(o[0])}" ${String(v[f.id] != null ? v[f.id] : f.def) === o[0] ? "selected" : ""}>${esc(o[1])}</option>`).join("")}</select>` : `<input data-pp="${f.id}" type="number" inputmode="decimal" min="${f.min}" max="${f.max}" step="${f.step}" value="${esc(v[f.id] != null ? v[f.id] : f.def)}">`)).join("");
    const res = () => { const r = P3.calc(it.id, S.params), vol = Math.abs(r.tris.reduce((s0, [a, b, c]) => s0 + (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6, 0)), g = Math.max(1, Math.round(vol / 1000 * 1.24 * 0.6));
      return `<div class="views" style="text-align:center">${P3.apercu(r, 640, 320)}</div><p><b>Encombrement :</b> ${r.bb.map((x) => Math.round(x)).join(" × ")} mm · <b>Filament :</b> ≈ ${g} g de PLA (remplissage ~30 %)${Math.max(r.bb[0], r.bb[1]) > 220 ? ` · <span class="ko">plus grand que 220 mm : vérifier le plateau de ton imprimante</span>` : ""}</p>${it.warn && it.warn(r.p) ? `<div class="warn">${esc(it.warn(r.p))}</div>` : ""}`; };
    pageShell(it.titre, `<div class="muted">Impression 3D · fichier STL généré dans l'appli, hors ligne</div><h2>${esc(it.titre)}</h2><p class="lead">${esc(it.resume)}</p><div class="sform noprint">${champs}</div><div id="pres">${res()}</div><div class="btns noprint"><button class="btn" id="mf3">Fichier 3MF (recommandé)</button><button class="btn sec" id="stl">Fichier STL</button><button class="btn sec" id="v3d">Vue 3D</button></div><h3>Conseils d'impression</h3><ul>${it.conseils.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p class="muted"><b>3MF</b> (recommandé) : unités en mm garanties, plus léger ; <b>STL</b> : le format universel. Ouvre-le dans ton trancheur (Cura, PrusaSlicer, Bambu Studio, OrcaSlicer…) qui produit le G-code pour TON imprimante (buse, plateau, filament, températures). Pas d'imprimante ? Les fablabs et certaines médiathèques impriment pour quelques euros.</p>`);
    document.querySelectorAll("[data-pp]").forEach((i) => { i.onchange = i.oninput = () => { S.params[i.dataset.pp] = i.value; $("#pres").innerHTML = res(); }; });
    $("#stl").onclick = () => { const r = P3.calc(it.id, S.params), nom = it.id + "_" + it.params.slice(0, 2).map((d) => r.p[d.id]).join("x") + ".stl"; dlFile(nom, P3.stl(it.id, r.tris), "model/stl", $("#msg")); };
    $("#mf3").onclick = () => { const r = P3.calc(it.id, S.params), nom = it.id + "_" + it.params.slice(0, 2).map((d) => r.p[d.id]).join("x") + ".3mf"; dlBin(nom, P3.m3f(it.titre, r.tris), "model/3mf", $("#msg")); };
    $("#v3d").onclick = () => { const r = P3.calc(it.id, S.params); VIEW3D.open({ titre: it.titre, tris: r.tris.map((t) => ({ p: t, c: "#f0a24a", g: 0, nom: it.titre })) }); };
  }
  // montage connecté : nom secret pour « Mes appareils » (tiré au hasard une fois) ; sujet des alertes au hasard pour un montage
  // réglé pour la première fois (un montage déjà réglé garde son sujet : l'appli ntfy du téléphone y est peut-être déjà abonnée)
  function assurerSujets(id, o0) {
    if (!window.KIT || !KIT.KITS[id] || !(KIT.CONNECTES || []).includes(id)) return o0;
    const all = store.get("ac_kits", {}), dans = !o0, o = o0 || Object.assign({}, all[id] || {}), avant = JSON.stringify(o);
    if (dans && !all[id]) o.nouveau = 1;
    if (!o.appli) o.appli = KIT.auHasard(id.replace(/^e_/, "").replace(/[^a-z0-9]/gi, "").slice(0, 20));
    if (o.nouveau && !o.sujet) { const s = (String(KIT.calc(id, o).code || "").match(/const char\* NTFY_SUJET = "([^"]*)"/) || [])[1]; if (s) o.sujet = KIT.auHasard(s.split("-")[0]); }
    if (dans && JSON.stringify(o) !== avant) { all[id] = o; store.set("ac_kits", all); }
    return o;
  }
  function renderElec(e) {
    if (window.KIT && KIT.KITS[e.id]) assurerSujets(e.id);
    const kit = window.KIT && KIT.KITS[e.id] ? KIT.calc(e.id, store.get("ac_kits", {})[e.id] || {}) : null;
    if (kit) e = Object.assign({}, e, { code: kit.code, biblio: kit.biblio, code2: kit.B.code2 || null, titre2: kit.B.titre2 || e.titre2, biblio2: kit.B.biblio2 || e.biblio2, etapes: [] });
    const tot = e.materiel.reduce((a, m) => a + m[1] * m[2], 0);
    let h = `<div class="muted">Électronique · ${esc(kit ? mcuNomCourt(kit) : e.carte)} · ${ETOILES(etoilesDe(e.niveau))} ${esc(e.niveau)}</div><h2>${esc(e.titre)}</h2><p class="lead">${esc(e.resume)}</p>`;
    if (kit) h += elecActionsHTML(e, kit) + KIT.html(e.id, kit).replace("<!--CABPAS-->", cablageHTML(e, kit));
    else h += `<h3>Matériel</h3><div class="tw"><table><tr><th>Composant</th><th>Qté</th><th>≈ €</th></tr>${e.materiel.map((m) => `<tr><td>${esc(m[0])}</td><td>${m[1]}</td><td>${Math.round(m[1] * m[2])}</td></tr>`).join("")}</table></div><p class="budget">Total ≈ <b>${Math.round(tot)} €</b> (sites de composants en ligne ; plus cher en magasin).</p>`;
    if (!kit) h += `<h3>Câblage broche par broche</h3><div class="tw"><table><tr><th>Élément</th><th>Relier à</th></tr>${e.cablage.map((c) => `<tr><td>${esc(c[0])}</td><td>${esc(c[1])}</td></tr>`).join("")}</table></div>`;
    if (e.code) h += programmeHTML(e, kit, true);
    if (!kit) h += `<h3>Étapes</h3><ol>${e.etapes.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><div class="warn"><b>Sécurité électrique :</b> ces montages fonctionnent en 5 / 12 V. Ne jamais commuter du 230 V avec ces cartes sans module certifié (relais intégré dans un boîtier, ou prise connectée du commerce) ; couper le courant avant toute intervention.</div>`;
    const ids = (e.liens || []).filter((id) => COM.GEN[id]); if (ids.length) h += lienCards(ids, "À fabriquer pour ce montage");
    h += lienP3D([e.titre, e.resume, e.etapes.join(" ")].join(" "));
    pageShell(e.titre, h);
    if (kit) { KIT.bind($app, e.id, store, () => { const y = window.scrollY; render(); window.scrollTo(0, y); }); bindElecActions(e, kit); bindCablage(e); bindClasseur(); }
    if (kit && iaOn()) { $app.insertAdjacentHTML("beforeend", persoHTML().replace("forme, ajout d'un tiroir, autre usage, autre matériau…", "autre capteur, autre carte, fonction en plus, autre alimentation…").replace("Ex. : ajouter un dossier, pieds en compas, version pour 2 enfants, assise rembourrée…", "Ex. : ajouter un capteur de CO2, alerte par SMS, fonctionner sur batterie, 3 zones au lieu de 2…")); bindPerso(e.titre + " (montage électronique, niveau " + nivNom(kit) + ")", e.resume); }
    bindProgramme(e, kit);
  }
  // classeur Excel de sourcing joint à un montage (radar : radar_xlsx.js)
  function bindClasseur() {
    const bt = $app.querySelector("[data-kclasseur]"); if (!bt) return;
    bt.onclick = () => { const b64 = window.RADAR_XLSX; if (!b64) { toast("Classeur indisponible dans cette version", 3000); return; }
      const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      dlBin("Radar_CDM324_ESP32-CAM_sourcing.xlsx", u, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $("#msg")); };
  }
  // ---------- « Câblage pas à pas » (débutant) : une connexion par étape, cochée au fur et à mesure (cablage.js) ----------
  function cablageHTML(e, kit) {
    S.cabGD = null; if (!window.CABLAGE || !window.CARTE) return "";
    let GD; try { GD = CABLAGE.guide(kit.B, KIT.LIB); } catch (er) { return ""; }
    if (!GD || !GD.ok) return "";
    const h = CABLAGE.cle(GD), st = store.get("ac_cablage", {})[e.id + "|" + h] || { h };
    S.cabGD = { id: e.id, h };
    return CABLAGE.html(GD, st, { h, mat: store.get("ac_install", {}).mat || {} });
  }
  function bindCablage(e) {
    if (!window.CABLAGE || !S.cabGD || S.cabGD.id !== e.id || !$("#cabPas")) return;
    const h = S.cabGD.h, k = e.id + "|" + h, st = store.get("ac_cablage", {})[k] || { h };
    CABLAGE.bind($app, st, (s2) => { const A = store.get("ac_cablage", {}); A[k] = Object.assign({}, s2, { h, t: Date.now() }); const cles = Object.keys(A); if (cles.length > 60) cles.sort((a, b) => (A[a].t || 0) - (A[b].t || 0)).slice(0, cles.length - 60).forEach((x) => delete A[x]); store.set("ac_cablage", A); },
      (k, v) => { const I = store.get("ac_install", {}); I.mat = I.mat || {}; if (v) I.mat[k] = Date.now(); else delete I.mat[k]; store.set("ac_install", I); });
  }
  // ---------- montage électronique : enregistrer dans mes projets, liste de courses, stock de composants ----------
  const nivNom = (kit) => ((kit.K.niveaux.find((n) => n[0] === kit.p.niveau) || [])[1] || "");
  const fourn = (ou) => String(ou || "divers").split(/[,;]/)[0].trim() || "divers";
  const CST = () => store.get("ac_stock_comp", {});
  const ckey = (x) => x[5] || ("n:" + String(x[0]).toLowerCase().replace(/\s+/g, " ").trim());
  const qnum = (q) => { if (typeof q === "number") return { n: q, u: "" }; const m = /^([\d.,]+)\s*(.*)$/.exec(String(q)); return m ? { n: parseFloat(m[1].replace(",", ".")) || 1, u: m[2] } : { n: 1, u: "" }; };
  const fq = (n, u) => String(Math.round(n * 100) / 100).replace(".", ",") + (u ? " " + u : "");
  // besoins du montage, regroupés (même composant = une seule ligne), avec ce qu'il y a en stock
  function besoinsElec(kit) {
    const st = CST(), M = new Map();
    const PP = store.get("ac_comp_perso", {});
    kit.bom.forEach((x) => { const k = ckey(x), q = qnum(x[1]), pp = PP[k] || {}; const o = M.get(k) || { k, nom: x[0], n: 0, u: q.u, prix: pp.prix != null && pp.prix !== "" ? Number(pp.prix) || x[2] : x[2], ref: pp.ref != null ? pp.ref : x[3] || "", ou: pp.fou != null ? pp.fou : x[4] || "" }; o.n += q.n; M.set(k, o); });
    return [...M.values()].map((o) => { const s = st[o.k] ? Number(st[o.k].q) || 0 : 0; return Object.assign(o, { stock: s, manque: Math.max(0, Math.round((o.n - s) * 100) / 100) }); });
  }
  function coursesElec(kit, manque) {   // regroupée par premier fournisseur, dans l'ordre de la nomenclature
    const G0 = {}; besoinsElec(kit).filter((x) => !manque || x.manque > 0).forEach((x) => { const f = fourn(x.ou); (G0[f] = G0[f] || []).push(x); });
    return Object.keys(G0).map((f) => ({ f, L: G0[f] }));
  }
  function coursesElecHTML(e, kit, opt) {
    opt = opt || {}; const B = besoinsElec(kit), nOk = B.filter((x) => !x.manque).length, aAch = B.reduce((a, x) => a + x.manque * x.prix, 0), gr = coursesElec(kit, opt.manque);
    return `<h3 style="margin-top:0">Liste de courses — ${esc(e.titre)} (${esc(nivNom(kit))})</h3><p class="muted" style="margin:0 0 6px">En stock : <b>${nOk} / ${B.length}</b> articles complets · reste à acheter ≈ <b>${Math.round(aAch)} €</b> sur ${Math.round(kit.total)} €${opt.edit ? " · la colonne « J'ai » met à jour ton stock de composants" : ""}.</p>` +
      gr.map((g) => `<h4 style="margin:10px 0 4px">${esc(g.f)}</h4><div class="tw"><table><tr><th>Article</th><th>Besoin</th><th>J'ai</th><th>À acheter</th><th>≈ €</th><th>Référence</th></tr>${g.L.map((x) => `<tr${x.manque ? "" : ' style="color:#2b8a3e"'}><td>${x.manque ? "☐" : "✔"} ${esc(x.nom)}</td><td>${fq(x.n, x.u)}</td><td>${opt.edit ? `<input data-cst="${esc(x.k)}" type="number" inputmode="decimal" min="0" step="any" value="${x.stock}" style="width:64px;padding:4px">` : fq(x.stock, x.u)}</td><td><b>${x.manque ? fq(x.manque, x.u) : "—"}</b></td><td>${Math.round(x.manque * x.prix)}</td><td>${esc(x.ref)}</td></tr>`).join("")}</table></div>`).join("") + (gr.length ? "" : `<p><b>Tout est en stock ✔</b></p>`);
  }
  function stockCompSet(x, q) { const st = CST(); if (q > 0) st[x.k] = { nom: x.nom, q: Math.round(q * 100) / 100, u: x.u, ref: x.ref, ou: x.ou }; else delete st[x.k]; store.set("ac_stock_comp", st); }
  // panneau « Composants électroniques » de Mon stock
  function stockCompHTML() {
    const st = CST(), K = Object.keys(st).sort((a, b) => String(st[a].nom).localeCompare(String(st[b].nom), "fr"));
    const enCours = store.get("ac_projets", []).filter((p) => p.type === "elec" && p.sortis && p.statut !== "fini");
    return `<div class="panel" id="stComp"><h3 style="margin-top:0">Composants électroniques (${K.length})</h3><p class="muted" style="margin:0 0 6px">Cartes, capteurs, modules, alimentations… Les montages électroniques comparent leur liste de courses à ce stock ; un projet lancé en sort ses composants (Mes projets › statut « En cours »).</p>
      ${K.length ? K.map((k) => `<div class="sitem"><span>${esc(st[k].nom)}${st[k].ref ? `<br><small class="muted">${esc(String(st[k].ref).slice(0, 70))}</small>` : ""}</span><button data-cm="${esc(k)}">−</button><b>${esc(fq(Number(st[k].q) || 0, st[k].u))}</b><button data-cp="${esc(k)}">+</button><button data-cd="${esc(k)}">✕</button></div>`).join("") : `<p class="muted">Vide. Le plus simple : ouvre un montage, « Liste de courses et stock », et remplis la colonne « J'ai » (ou « J'ai tout acheté »).</p>`}
      ${enCours.length ? `<p class="muted" style="margin:8px 0 0">Sortis pour des projets en cours : ${enCours.map((p) => esc(nomCourtProjet(p))).join(", ")}.</p>` : ""}
      <h4>Fichier Excel « Mon stock »</h4><p class="muted" style="margin:0 0 6px">Un seul fichier pour tout : composants électroniques avec leurs références fournisseurs, bois et matériaux, produits de finition, outillage (un onglet chacun). Exporte-le, modifie-le dans Excel, LibreOffice ou Google Sheets (quantités, références, nouvelles lignes), puis réimporte-le. Il sert aussi à passer le stock d'un appareil à l'autre.</p><div class="btns"><button class="btn sec" id="csExp">Exporter tout mon stock (Excel)</button><button class="btn sec" id="csImp">Importer le fichier (Excel ou CSV)</button><input type="file" id="csFile" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" style="display:none"></div><div id="csMsg" class="muted"></div><div id="csPrev"></div><h4>Ajouter un composant</h4><div class="sform"><input id="cnNom" list="libComp" placeholder="Nom : commence à taper (ESP32, relais, DS18B20…)" style="grid-column:1/3"><datalist id="libComp">${window.KIT ? [...new Set(Object.values(KIT.LIB).map((x) => x.nom))].sort((a, b) => a.localeCompare(b, "fr")).map((nm) => `<option value="${esc(nm)}">`).join("") : ""}</datalist><input id="cnQ" type="number" inputmode="decimal" min="0" step="any" value="1" placeholder="Quantité"><input id="cnRef" placeholder="Référence (facultatif)"></div><div class="btns"><button class="btn sec" id="cnAdd">Ajouter au stock</button></div></div>`;
  }
  function bindStockComp() {
    if (!$("#stComp")) return;
    const csO = () => ({ KIT: window.KIT, REFCOMP: window.REFCOMP || [], PCBBOM: window.PCBBOM, usage: S.csUsage || (S.csUsage = COMPSTOCK.usages(window.KIT, window.ELEC)), stock: CST(), perso: store.get("ac_comp_perso", {}), STOCK: window.STOCK, bois: store.get("ac_stock", []), fin: store.get("ac_stock_fin", {}), OUTILLAGE: window.OUTILLAGE, outils: store.get("ac_outillage", {}) });
    $("#csExp").onclick = () => { const d = new Date(), nom = "Mon_stock_atelier_" + d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + ".xlsx";
      try { dlBin(nom, COMPSTOCK.classeurTout(csO()), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $("#csMsg")); } catch (e) { $("#csMsg").textContent = "Export impossible : " + (e.message || e); } };
    $("#csImp").onclick = () => $("#csFile").click();
    $("#csFile").onchange = async (ev) => { const f = ev.target.files[0]; ev.target.value = ""; if (!f) return; const M = $("#csMsg"), P = $("#csPrev"); M.textContent = "Lecture de " + f.name + "…"; P.innerHTML = "";
      try {
        const feuilles = /\.csv$/i.test(f.name) ? XLSX.lireCSV(await f.text()) : await XLSX.lire(await f.arrayBuffer()), TT = COMPSTOCK.analyserTout(feuilles, csO()), A = TT.composants || { resume: { maj: [], ajout: [], retire: [], refs: [], erreurs: [], lignes: 0, absents: 0 } }, r = A.resume;
        if (!TT.composants && !TT.bois && !TT.fin && !TT.outils) throw new Error(TT.erreurs[0] || "aucun onglet reconnu (Composants et stock, Bois et matériaux, Produits de finition, Outillage)");
        const li = (t, L) => L.length ? `<p style="margin:6px 0 2px"><b>${t} (${L.length})</b></p><ul style="margin:0 0 4px 18px;padding:0">${L.slice(0, 40).map((x) => `<li>${esc(x)}</li>`).join("")}${L.length > 40 ? `<li>… et ${L.length - 40} autres</li>` : ""}</ul>` : "";
        const Bo = TT.bois, Fi = TT.fin, Ou = TT.outils, rien = !r.maj.length && !r.ajout.length && !r.retire.length && !r.refs.length && !(Bo && (Bo.ajout.length || Bo.retire.length)) && !(Fi && Fi.maj.length) && !(Ou && (Ou.oui.length || Ou.non.length));
        M.textContent = `${f.name} : ${r.lignes} lignes lues.`;
        P.innerHTML = `<div class="panel" style="background:#fffbe6">${rien ? "<p><b>Aucun changement</b> : le fichier correspond déjà à ton stock.</p>" : li("Quantités modifiées", r.maj) + li("Ajoutés au stock", r.ajout) + li("Retirés du stock (quantité 0)", r.retire) + li("Références modifiées", r.refs) + (Bo ? li("Bois et matériaux ajoutés", Bo.ajout) + li("Bois et matériaux retirés", Bo.retire) : "") + (Fi ? li("Produits de finition", Fi.maj) : "") + (Ou ? li("Outils cochés (« j'ai »)", Ou.oui) + li("Outils décochés", Ou.non) : "")}${li("Lignes ignorées", r.erreurs.concat(Bo ? Bo.erreurs : [], TT.erreurs))}${r.absents ? `<p class="muted">${r.absents} article(s) de ton stock absents du fichier : conservés tels quels.</p>` : ""}${rien ? "" : `<div class="btns"><button class="btn" id="csOk">Appliquer</button><button class="btn sec" id="csNo">Annuler</button></div>`}</div>`;
        if (!rien) { $("#csOk").onclick = () => { if (TT.composants) { store.set("ac_stock_comp", A.stock); store.set("ac_comp_perso", A.perso); } if (Bo) { store.set("ac_stock", Bo.liste); if (window.STOCK) STOCK.apply(Bo.liste); S.sugg = null; } if (Fi) store.set("ac_stock_fin", Fi.stock); if (Ou) store.set("ac_outillage", Ou.coches); const y = window.scrollY; renderStock(); window.scrollTo(0, y); const m2 = $("#csMsg"); if (m2) m2.textContent = "Stock mis à jour depuis " + f.name + "."; };
          $("#csNo").onclick = () => { P.innerHTML = ""; M.textContent = "Import annulé."; }; }
      } catch (e) { M.textContent = "Import impossible : " + (e.message || e); }
    };
    const st = CST(), maj = () => { const y = window.scrollY; renderStock(); window.scrollTo(0, y); }, set = (k, q) => { const S2 = CST(); if (!S2[k]) return; if (q > 0) S2[k].q = Math.round(q * 100) / 100; else delete S2[k]; store.set("ac_stock_comp", S2); maj(); };
    document.querySelectorAll("[data-cm]").forEach((b) => b.onclick = () => set(b.dataset.cm, (Number(st[b.dataset.cm].q) || 0) - 1));
    document.querySelectorAll("[data-cp]").forEach((b) => b.onclick = () => set(b.dataset.cp, (Number(st[b.dataset.cp].q) || 0) + 1));
    document.querySelectorAll("[data-cd]").forEach((b) => b.onclick = () => { if (confirm("Retirer « " + st[b.dataset.cd].nom + " » du stock ?")) set(b.dataset.cd, 0); });
    $("#cnAdd").onclick = () => { const nom = $("#cnNom").value.trim(), q = Number(String($("#cnQ").value).replace(",", ".")) || 0; if (!nom || q <= 0) return;
      // si le nom correspond à un composant des montages, on prend sa clé (le stock sera reconnu par les montages)
      const L = window.KIT ? KIT.LIB : {}, n = nom.toLowerCase(), kl = Object.keys(L).find((k) => String(L[k].nom).toLowerCase() === n), k = kl ? "lib:" + kl : "n:" + n.replace(/\s+/g, " ");
      const S2 = CST(), o = S2[k] || { nom: kl ? L[kl].nom : nom, q: 0, u: "", ref: $("#cnRef").value.trim() || (kl ? L[kl].ref : ""), ou: kl ? L[kl].ou : "" }; o.q = Math.round(((Number(o.q) || 0) + q) * 100) / 100; S2[k] = o; store.set("ac_stock_comp", S2); maj(); };
  }
  // pièces du circuit imprimé KiCad du montage, reliées au stock (clés « pcb:… »)
  function pcbDossier(e, kit) { return e.id.replace(/^e_/, "") + "_" + (kit.p.niveau || "base"); }
  function pcbLignes(e, kit) {
    const PB = window.PCBBOM, dos = pcbDossier(e, kit), c = PB && PB.cartes[dos]; if (!c) return null;
    const st = CST();
    return { c, dos, L: Object.keys(c.pieces).map((k) => { const p = PB.pieces[k], sk = k === "pcb" ? "pcb:carte_" + dos : "pcb:" + k, nom = k === "pcb" ? "Circuit imprimé « " + dos + " » " + c.l + " × " + c.h + " mm (lot de 5)" : p.nom, b = c.pieces[k], a = Number((st[sk] || {}).q) || 0;
      return { k: sk, nom, u: k === "pcb" ? "lot" : "pce", ref: p.fou + " " + p.ref, ou: p.aut, fou: p.fou, refF: p.ref, cond: p.cond, prix: p.prix, b, a, m: Math.max(0, b - a) }; }) };
  }
  function pcbDiffere(e, kit) { try { const N1 = CARTE.netlist(kit.B, KIT.LIB), N0 = CARTE.netlist(KIT.calc(e.id, { niveau: kit.p.niveau || "base" }).B, KIT.LIB); const f = (N) => JSON.stringify([N.items.map((i) => i.pins.map((p) => p.net)), N.res.map((r) => [r.val, r.a, r.b])]); return f(N1) !== f(N0); } catch (er) { return false; } }
  function pcbBomHTML(e, kit) {
    const R = pcbLignes(e, kit); if (!R) return "";
    const { c, L } = R, nM = L.filter((x) => x.m > 0).length, petit = c.l <= 100 && c.h <= 100;
    return `<div class="panel" style="background:#fff"><h4 style="margin-top:0">Pièces du circuit imprimé (dossier ${esc(R.dos)}) — reliées à ton stock</h4>
      <p class="muted" style="margin:0 0 6px">Carte ${c.l} × ${c.h} mm${petit ? " : entre dans le format 100 × 100 mm, le moins cher chez les fabricants (dès ≈ 2 $ les 5, port en plus)" : " : plus grande que 100 × 100 mm, le prix s'affiche en déposant le fichier Gerber"}. ${c.trous} trou(s) de fixation M3. La carte Arduino / ESP32 et les modules ne sont pas dans ce tableau : ils sont dans « Liste de courses et stock ».</p>
      <div class="tw"><table><tr><th>Pièce</th><th>Besoin</th><th>J'ai</th><th>À acheter</th><th>Fournisseur · référence</th><th>Autres sources</th></tr>${L.map((x) => `<tr${x.m ? ' style="background:#fff4e5"' : ""}><td>${esc(x.nom)}<div class="muted" style="font-size:12px">${esc(x.cond)}</div></td><td>${x.b}</td><td><input type="number" min="0" step="1" data-pcbst="${esc(x.k)}" value="${x.a}" style="width:4.5em"></td><td><b>${x.m || "—"}</b></td><td>${esc(x.fou)} <b>${esc(x.refF)}</b></td><td style="font-size:12px">${esc(x.ou)}</td></tr>`).join("")}</table></div>
      <p class="muted" style="font-size:13px">${nM ? nM + " pièce(s) à acheter." : "Tout est en stock ✔"} Les références RS / Farnell ont été vérifiées en novembre 2026 ; les sachets (5, 25…) servent pour plusieurs cartes. Les mêmes lignes sont dans ton fichier Excel « Mon stock » (rubrique « Circuits imprimés »).</p>
      <div class="btns"><button class="btn sec" id="ePcbAch">J'ai acheté ce qui manque : ajouter au stock</button><button class="btn sec" id="ePcbCsv">Liste d'achat (CSV)</button><button class="btn sec" id="ePcbSort">Carte montée : sortir ces pièces du stock</button></div><div id="ePcbMsg" class="muted"></div></div>`;
  }
  function bindPcbBom(e, kit) {
    if (!$("#ePcbAch")) return;
    const M = $("#ePcbMsg"), redo = () => { const bx = $("#eCarteBox"); bx.style.display = "none"; $("#eCarte").onclick(); const d0 = bx.querySelector("details"), d3 = $("#ePcbAch") && $("#ePcbAch").closest("details"); if (d3) { d0.open = false; d3.open = true; } };
    document.querySelectorAll("[data-pcbst]").forEach((inp) => inp.onchange = () => { const x = pcbLignes(e, kit).L.find((y) => y.k === inp.dataset.pcbst); if (x) { stockCompSet(x, Math.max(0, Math.round(Number(inp.value) || 0))); setTimeout(redo, 0); } });
    $("#ePcbAch").onclick = () => { const L = pcbLignes(e, kit).L.filter((x) => x.m > 0); if (!L.length) { M.textContent = "Tout est déjà en stock."; return; } L.forEach((x) => stockCompSet(x, x.a + x.m)); redo(); $("#ePcbMsg").textContent = L.length + " pièce(s) ajoutée(s) au stock."; };
    $("#ePcbSort").onclick = () => { const L = pcbLignes(e, kit).L; if (L.some((x) => x.m > 0)) { M.textContent = "Il manque des pièces : achète-les d'abord (ou corrige « J'ai »)."; return; } if (!confirm("Retirer du stock les pièces de cette carte ?")) return; L.forEach((x) => stockCompSet(x, x.a - x.b)); redo(); $("#ePcbMsg").textContent = "Pièces sorties du stock."; };
    $("#ePcbCsv").onclick = () => { const R = pcbLignes(e, kit), q = (v) => '"' + String(v).replace(/"/g, '""') + '"';
      const rows = [["Pièce", "Besoin", "J'ai", "À acheter", "Fournisseur", "Référence", "Autres sources", "Remarque"]].concat(R.L.map((x) => [x.nom, x.b, x.a, x.m, x.fou, x.refF, x.ou, x.cond]));
      dlFile(R.dos + "_pieces_circuit_imprime.csv", "\ufeff" + rows.map((r) => r.map(q).join(";")).join("\r\n"), "text/csv", M); };
  }
  function mcuNomCourt(kit) { const L = KIT.LIB, ks = (kit.B.blocs || []).filter((b) => window.PROG && PROG.CARTES[b.k]).map((b) => PROG.CARTES[b.k].nom.split(" (")[0]); return ks.length ? [...new Set(ks)].join(" + ") : "sans carte programmable"; }
  function elecActionsHTML(e, kit) {
    const B = besoinsElec(kit), nOk = B.filter((x) => !x.manque).length;
    return `<div class="panel noprint" style="background:#f4f8ef"><b>Ce montage, réglé comme ci-dessous (${esc(nivNom(kit))})</b><p class="muted" style="margin:4px 0">Composants en stock : <b>${nOk} / ${B.length}</b>${nOk < B.length ? ` · il manque ${B.length - nOk} article(s)` : " · tout est là ✔"}</p>${manqueHTML(e, kit)}<div class="btns"><button class="btn" id="eSave">Enregistrer dans mes projets</button><button class="btn sec" id="eLc">Liste de courses et stock</button><button class="btn sec" id="eCarte">Câblage d'essai, carte maison, circuit imprimé</button><button class="btn sec" id="eProg">Programmer la carte</button>${kit.B.ble ? `<button class="btn sec" id="eBle">📶 Lire en Bluetooth</button>` : ""}</div><div id="eCarteBox" style="display:none"></div><div id="eProgBox" style="display:none"></div><div id="eLcBox" style="display:none"><label style="font-size:14px;display:block;margin:6px 0"><input type="checkbox" id="eLcMq" ${S.lcManque ? "checked" : ""}> Seulement ce qui manque (exports compris)</label><div class="btns"><button class="btn sec" id="eLcCopy">Copier</button><button class="btn sec" id="eLcCsv">Tableur (CSV)</button><button class="btn sec" id="eLcPdf">PDF</button><button class="btn sec" id="eLcAt">Cases à cocher (mode atelier)</button><button class="btn sec" id="eLcAch">J'ai tout acheté : ajouter au stock</button></div><div id="eLcList" class="panel" style="background:#fff"></div></div><div id="eMsg" class="muted"></div></div>`;
  }
  function bindElecActions(e, kit) {
    if (!$("#eSave")) return;
    const dosK = pcbDossier(e, kit);
    const carteKiCadHTML = () => { const PB = window.PCBBOM, c = PB && PB.cartes[dosK], dif = pcbDiffere(e, kit);
      return c ? `<div class="panel" style="background:#fff"><p>Vrai circuit imprimé de ce montage (niveau ${esc(nivNom(kit))}), prêt à faire fabriquer : fichier Gerber à envoyer au fabricant (JLCPCB, PCBWay, Aisler…), projet KiCad, schéma PDF, nomenclature avec références RS / Farnell, mode d'emploi. Carte ${c.l} × ${c.h} mm, composants traversants à souder soi-même ; la ${esc(mcuNomCourt(kit))} et les modules s'y branchent sur barrettes.</p>${dif ? `<p style="background:#fff4e5;padding:6px;border-radius:6px">⚠ Tes réglages changent le câblage par rapport au niveau « ${esc(nivNom(kit))} » standard. Le circuit imprimé téléchargeable correspond aux réglages par défaut de ce niveau ; la plaque d'essai et la carte maison ci-dessus suivent, elles, tes réglages.</p>` : ""}<div class="btns"><button class="btn" id="eKicadDl">Télécharger les fichiers du circuit imprimé (${esc(dosK)}.zip)</button></div><div id="eKicadMsg" class="muted"></div></div>` + pcbBomHTML(e, kit)
        : `<div class="panel" style="background:#fff"><p>Pas de circuit imprimé pour ce montage.</p></div>`; };
    if ($("#eCarte")) $("#eCarte").onclick = () => { const bx = $("#eCarteBox"); if (bx.style.display !== "none") { bx.style.display = "none"; return; } bx.style.display = "block";
      const ES = window.CARTE && CARTE.essai ? CARTE.essai(kit.B, KIT.LIB) : { ok: false, raison: "module absent" };
      const c = window.CARTE ? CARTE.generer(kit.B, KIT.LIB) : { ok: false, raison: "module absent" };
      const T = { dupont: "Dupont M-F", strap: "strap", fil: "fil du composant", volant: "hors plaque", composant: "à enficher" };
      const essaiH = ES.ok ? `<p class="muted" style="margin:0 0 6px">Pour tester le montage avant de souder : la carte ${esc(ES.mcu)} reste à côté de la plaque d'essai, reliée par des fils Dupont ; les petits modules s'enfichent dans la plaque, les capteurs à fils et les modules à borniers arrivent dessus par leurs fils. Rail + du haut : ${esc(ES.rails.haut)}${ES.rails.bas !== ES.rails.haut ? ", rail + du bas : " + esc(ES.rails.bas) : ""} ; rails − : GND. Colonnes numérotées comme sur la plaque (1 à 63) ; les 5 trous d'une demi-colonne (a-e ou f-j) sont reliés entre eux.</p><div style="overflow-x:auto;-webkit-overflow-scrolling:touch">${ES.svg}</div><p class="muted" style="font-size:12px;margin:2px 0">Faire glisser le plan de côté pour le voir en entier.</p>
          <h4>Fils à poser, dans l'ordre (${ES.fils.length})</h4><div class="tw"><table><tr><th>N°</th><th>Type</th><th>De</th><th>Vers</th><th>Rôle</th></tr>${ES.fils.map((f, i) => `<tr><td>${i + 1}</td><td>${esc(T[f.type] || f.type)}</td><td>${esc(f.de)}</td><td><b>${esc(f.vers)}</b></td><td>${esc(f.quoi)}</td></tr>`).join("")}</table></div>
          <details><summary><b>Sans plaque : câblage « en volant »</b> (points à réunir, avec des Dupont, des dominos Wago 221 ou des épissures)</summary><div class="tw"><table><tr><th>Liaison</th><th>Points à réunir</th></tr>${ES.volant.map((v) => `<tr><td><b>${esc(v.nom)}</b></td><td>${v.points.map(esc).join(" ↔ ")}</td></tr>`).join("")}</table></div></details>
          <ul>${ES.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
          <p class="muted" style="font-size:13px"><b>Matériel d'essai :</b> ${ES.bom.map((x) => esc(x[1] + " × " + x[0] + " (" + x[2] + ")")).join(" · ")}. Les résistances et condensateurs de la liste de courses s'enfichent directement.</p>
          <p class="muted" style="font-size:13px"><b>Version soudée identique :</b> une plaque à souder « au format plaque d'essai » (mêmes colonnes et rails, type Perma-Proto) reprend ce plan trou pour trou. Sur une plaque à bandes, chaque colonne = un morceau de bande : couper la bande entre e et f.</p>` : `<p>${esc(ES.raison)}</p>`;
      bx.innerHTML = `<div class="panel" style="background:#fff"><h3 style="margin-top:0">Câblage et cartes : ${esc(e.titre)} (${esc(nivNom(kit))})</h3>
        <details open><summary><b>1. Essai sur plaque d'essai sans soudure / en volant</b></summary>${essaiH}</details>
        <details><summary><b>2. Carte maison soudée (plaque à pastilles)</b></summary>${c.ok ? `<div class="panel" style="background:#fff"><h3 style="margin-top:0">Carte maison : ${esc(e.titre)} (${esc(nivNom(kit))})</h3><p class="muted" style="margin:0 0 6px">À la place de la plaque d'essai et de la carte d'extension à borniers : la ${esc(c.mcu)} et les petits modules se branchent sur des barrettes femelles (on peut les retirer), tout ce qui sort de la carte arrive sur des borniers à vis, et les liaisons se soudent fil à fil sous la plaque. Vue de DESSUS : sous la plaque, tout est inversé gauche ↔ droite.</p>${c.svg}<p class="muted" style="font-size:12px">Bleu : carte programmable · violet : module sur barrette femelle · vert : bornier à vis · gris : composants soudés. Rouge = +5 V, noir = GND, orange = 3,3 V / 12 V, vert = signal.</p>
        <h4>Liaisons à souder (${c.liaisons.length})</h4><div class="tw"><table><tr><th>De</th><th>Vers</th><th>Rôle</th></tr>${c.liaisons.map((l) => `<tr><td>${esc(l.de)}</td><td><b>${esc(l.vers)}</b></td><td>${esc(l.nom)}</td></tr>`).join("")}</table></div>
        ${c.notes.length ? `<ul>${c.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}
        <h4>Matériel de la carte</h4><div class="tw"><table><tr><th>Article</th><th>Qté</th><th>≈ €</th><th>Référence</th></tr>${c.bom.map((x) => `<tr><td>${esc(x[0])}</td><td>${x[1]}</td><td>${Math.round(x[1] * x[2] * 10) / 10}</td><td>${esc(x[3])}</td></tr>`).join("")}</table></div>
        <p class="muted" style="font-size:13px">Remplace : la carte d'extension à borniers, la plaque d'essai et les fils Dupont. Les modules gardent leur brochage : aligne chaque barrette sur la sérigraphie du module (l'ordre VCC / GND / SDA / SCL change d'un fabricant à l'autre). Contrôle au multimètre avant d'insérer la carte : pas de court-circuit entre +5 V et GND.</p>
        </div>` : `<div class="panel" style="background:#fff"><p>${esc(c.raison)}</p><p>Cette carte se raccorde par un câble ; le circuit imprimé (section 3) porte une barrette « Vers la carte … » où chaque broche est marquée (G33 = GPIO 33).</p></div>`}</details>
        <details><summary><b>3. Circuit imprimé à faire fabriquer (KiCad)</b></summary>${carteKiCadHTML()}<p><a href="#" id="eCarteG">Guide : fabriquer ses cartes électroniques</a></p></details></div>`;
      const g = $("#eCarteG"); if (g) g.onclick = (ev) => { ev.preventDefault(); S.sel = CAT.find((c2) => c2.src === "elec" && c2.id === "e_guide_carte"); render(); window.scrollTo(0, 0); };
      const dl = $("#eKicadDl"); if (dl) dl.onclick = async () => { const M2 = $("#eKicadMsg"), nom = dosK + ".zip";
        try { const r = await fetch("cartes/" + nom); if (!r.ok) throw new Error(r.status); const b = new Uint8Array(await r.arrayBuffer()); await dlBin(nom, b, "application/zip", M2); }
        catch (er) { const a = document.createElement("a"); a.href = "cartes/" + nom; a.download = nom; document.body.appendChild(a); a.click(); a.remove(); M2.textContent = "Si rien ne se télécharge : le fichier est dans le dossier « cartes » livré à côté de l'appli PC (" + nom + ")."; } };
      bindPcbBom(e, kit); };
    if ($("#eBle")) $("#eBle").onclick = () => { S.view = "ble"; S.sel = null; render(); window.scrollTo(0, 0); };
    if ($("#eProg")) $("#eProg").onclick = () => { const bx = $("#eProgBox"); if (bx.style.display !== "none") { bx.style.display = "none"; return; } bx.style.display = "block";
      const L = window.PROG ? PROG.cartesDe(kit.B) : [];
      bx.innerHTML = `<div class="panel" style="background:#f7f5ff"><h3 style="margin-top:0">Programmer : ${esc(e.titre)} (${esc(nivNom(kit))})</h3>${L.length ? L.map((c) => PROG.carteHTML(c.k, PROG.CARTES[c.k].nom + (c.titre && !/^carte|^arduino|^esp32/i.test(c.titre) ? " — " + c.titre : ""))).join("") : "<p>Ce montage n'a pas de carte programmable.</p>"}
        <h4>Logiciels (tous gratuits)</h4>${PROG.logicielsHTML()}<p class="muted" style="font-size:13px">Il faut un ordinateur (Windows, macOS ou Linux) pour programmer ; le téléphone sert ensuite à piloter et recevoir les alertes. Les bibliothèques à installer sont listées sous chaque programme.</p><p><a href="#" id="eProgG">Guide complet : programmer les cartes</a></p></div>`;
      const g2 = $("#eProgG"); if (g2) g2.onclick = (ev) => { ev.preventDefault(); S.sel = CAT.find((c2) => c2.src === "elec" && c2.id === "e_guide_prog"); render(); window.scrollTo(0, 0); }; };
    const M = $("#eMsg"), lignes = () => coursesElec(kit, S.lcManque);
    const remplit = () => { $("#eLcList").innerHTML = coursesElecHTML(e, kit, { edit: true, manque: S.lcManque });
      document.querySelectorAll("[data-cst]").forEach((inp) => inp.onchange = () => { const x = besoinsElec(kit).find((y) => y.k === inp.dataset.cst); if (x) { stockCompSet(x, Math.max(0, Number(String(inp.value).replace(",", ".")) || 0)); M.textContent = "Stock mis à jour."; remplit(); } }); };
    $("#eSave").onclick = () => { const nv = { type: "elec", src: "elec", id: e.id, params: Object.assign({}, store.get("ac_kits", {})[e.id] || {}), titre: e.titre + " (" + nivNom(kit) + ")" };
      const L = store.get("ac_projets", []).filter((q) => q.type === "elec" && q.id === e.id);
      if (L.length && !L.some((q) => memeProjet(q, nv))) { projetChoix(L, nv, M); return; }
      saveProjet(nv, M); };
    $("#eLc").onclick = () => { const b = $("#eLcBox"), open = b.style.display === "none"; b.style.display = open ? "" : "none"; if (open) { remplit(); b.scrollIntoView({ behavior: "smooth", block: "start" }); } };
    $("#eLcMq").onchange = (ev) => { S.lcManque = ev.target.checked; remplit(); };
    const qa = (x) => S.lcManque ? fq(x.manque, x.u) : fq(x.n, x.u);
    const texte = () => [e.titre + " (" + nivNom(kit) + ") — " + (S.lcManque ? "à acheter" : "liste de courses")].concat(lignes().map((g) => "\n" + g.f.toUpperCase() + "\n" + g.L.map((x) => "☐ " + qa(x) + " × " + x.nom + (x.ref ? " — " + x.ref : "")).join("\n"))).join("\n");
    $("#eLcCopy").onclick = async () => { try { await navigator.clipboard.writeText(texte()); M.textContent = "Liste copiée : colle-la dans un mail, un SMS ou une note."; } catch (er) { M.textContent = "Copie impossible ici : utilise le CSV ou le PDF."; } };
    $("#eLcCsv").onclick = () => { const q = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"', n2 = (v) => String(Math.round(v * 100) / 100).replace(".", ",");
      const rows = [["Fournisseur", "Article", "Besoin", "En stock", "À acheter", "Unité", "Prix unitaire ≈ €", "À payer ≈ €", "Référence", "Où l'acheter"]].concat(lignes().flatMap((g) => g.L.map((x) => [g.f, x.nom, n2(x.n), n2(x.stock), n2(x.manque), x.u, n2(x.prix), n2(x.manque * x.prix), x.ref, x.ou])));
      dlFile(e.id.replace(/^e_/, "") + "_liste_de_courses.csv", "﻿" + rows.map((r) => r.map(q).join(";")).join("\r\n"), "text/csv", M); };
    $("#eLcPdf").onclick = () => { const host = document.createElement("div"); host.innerHTML = coursesElecHTML(e, kit, { manque: S.lcManque }); host.style.cssText = "position:absolute;left:-10000px;top:0;width:800px"; document.body.appendChild(host); Promise.resolve(PDFX.exportPDF(e.titre + " — liste de courses", host, M)).finally(() => host.remove()); };
    $("#eLcAt").onclick = () => modeAtelier(e.titre, [{ t: S.lcManque ? "À acheter" : "Liste de courses", items: lignes().flatMap((g) => g.L.map((x) => qa(x) + " × " + x.nom + (x.ref ? " — " + x.ref : ""))) }, { t: "Montage", items: kit.B.montage || [] }, { t: "Essais", items: (kit.B.essais || []).map((x) => x[0] + " → " + x[1]) }], "elec:" + e.id);
    $("#eLcAch").onclick = () => { const B = besoinsElec(kit).filter((x) => x.manque > 0); if (!B.length) { M.textContent = "Tout est déjà en stock."; return; } if (!confirm("Ajouter au stock les " + B.length + " article(s) manquants (quantités du montage) ?")) return; B.forEach((x) => stockCompSet(x, x.stock + x.manque)); M.textContent = B.length + " article(s) ajoutés au stock de composants."; remplit(); };
  }
  // sortie / retour des composants d'un projet électronique (Mes projets)
  function sortirComposants(p, kit, list, save) {
    const B = besoinsElec(kit), pris = {}, manque = [];
    B.forEach((x) => { const t = Math.min(x.n, x.stock); if (t > 0) { pris[x.k] = t; stockCompSet(x, x.stock - t); } if (x.n - t > 0) manque.push(fq(x.n - t, x.u) + " × " + x.nom); });
    p.sortis = { d: Date.now(), q: pris, info: Object.fromEntries(B.filter((x) => pris[x.k]).map((x) => [x.k, { nom: x.nom, u: x.u, ref: x.ref, ou: x.ou }])) }; const msg = Object.keys(pris).length + " article(s) sortis du stock." + (manque.length ? "\n\nPas en stock (à acheter) : " + manque.join(", ") + "." : ""); save(msg.replace("\n\n", " ")); alert(msg);
  }
  function rendreComposants(p, save) {
    if (!p.sortis) return; const st = CST(); Object.keys(p.sortis.q).forEach((k) => { const i = (p.sortis.info || {})[k] || { nom: k }, o = st[k] || Object.assign({ q: 0 }, i); o.q = Math.round(((Number(o.q) || 0) + p.sortis.q[k]) * 100) / 100; st[k] = o; }); store.set("ac_stock_comp", st); delete p.sortis; save("Composants remis en stock.");
  }

  // ---------- guide « vers l'autonomie » : relie calculs, modèles, montages et fiches ----------
  function renderAutonomie() {
    const L = (src, id) => { const i = CAT.findIndex((c) => c.src === src && c.id === id); if (i < 0) return ""; const t = { com: "plan", calc: "calcul", elec: "montage + programme", fiche: "fiche", jardin: "guide", p3d: "impression 3D" }[src] || ""; return `<li style="list-style:none;padding:7px 0;border-bottom:1px solid #eee"><a href="#" data-li="${i}">${esc(CAT[i].g.titre)}</a><br><span class="muted" style="font-size:12px">${t}</span></li>`; };
    const bloc = (titre, intro, items) => { const li = items.map((x) => L(x[0], x[1])).join(""); return li ? `<h3>${titre}</h3><p>${intro}</p><ul style="padding-left:0;margin:0">${li}</ul>` : ""; };
    pageShell("Vers l'autonomie", `<div class="muted">Autonomie · guide</div><h2>Vers l'autonomie : par où commencer</h2><p class="lead">L'autonomie se gagne par petites marches : d'abord consommer moins, ensuite produire, enfin stocker. Chaque étape ci-dessous renvoie aux calculs, aux plans et aux montages de l'appli.</p>`
      + bloc("1. Mesurer avant d'investir", "On ne réduit bien que ce qu'on mesure : consommation électrique de la maison, besoins en eau du jardin.", [["calc", "conso_appareils"], ["elec", "e_linky"], ["elec", "e_prise_energie"], ["calc", "solaire"], ["calc", "pluie"], ["elec", "e_pluviometre"], ["elec", "e_tableau_bord"]])
      + bloc("2. L'eau : récupérer, stocker, pomper, arroser", "Un toit de 60 m² donne plus de 30 000 L d'eau par an dans le Centre. Le paillage et le goutte-à-goutte divisent l'arrosage par 2 ou 3 ; les toilettes sèches économisent 30 % de l'eau de la maison.", [["calc", "pluie"], ["calc", "cuve_mois"], ["com", "support_cuve_ibc"], ["com", "socle_recuperateur"], ["fiche", "a_eau_pluie"], ["elec", "e_niveau_cuve"], ["elec", "e_compteur_pluie"], ["calc", "pompe"], ["elec", "e_pompe_recup"], ["com", "abri_pompe"], ["calc", "goutte"], ["elec", "e_arrosage_web"], ["elec", "e_arrosage_meteo"], ["elec", "e_arrosage"], ["com", "bac_reserve_eau"], ["p3d", "piquet_goutte"], ["p3d", "support_ultrason"], ["com", "toilettes_seches"], ["fiche", "ent_fosse"], ["fiche", "ent_guide"], ["fiche", "ent_eaux_grises"], ["com", "bac_filtre_eaux_grises"], ["fiche", "a_filtre"], ["elec", "e_alarme_gel"], ["elec", "e_alarme_fosse"], ["elec", "e_fuite_eau"], ["com", "lavoir_exterieur"]])
      + bloc("3. L'énergie : produire, stocker, ne rien gaspiller", "Commencer petit (un abri, une cabane, l'atelier) en 12 V, puis grandir. La batterie est la pièce la plus chère : la protéger (coupure basse tension) et utiliser le surplus plutôt que le perdre.", [["calc", "solaire"], ["calc", "cable_dc"], ["com", "support_panneau_solaire"], ["fiche", "a_solaire"], ["com", "coffre_batteries"], ["elec", "e_abri_solaire"], ["elec", "e_moniteur_batterie"], ["elec", "e_delestage"], ["elec", "e_recharge_surplus"], ["com", "abri_groupe"], ["elec", "e_tracker"], ["calc", "eolienne"], ["com", "mat_eolienne"], ["com", "support_panneaux_abri"], ["com", "carport_solaire"], ["elec", "e_production_solaire"], ["elec", "e_pompe_fil_soleil"], ["calc", "chauffe_eau_sol"], ["com", "chauffe_eau_solaire_bois"], ["elec", "e_chauffe_eau_solaire"], ["com", "four_solaire"], ["com", "cuiseur_parabolique"]])
      + bloc("4. Se chauffer au bois sans gaspiller", "Un poêle récent brûle 4 à 5 fois moins de bois qu'une cheminée ouverte, et un bois sec (moins de 20 %) chauffe deux fois plus qu'un bois vert.", [["calc", "bois_chauffage"], ["calc", "bois_terrain"], ["elec", "e_humidite_bois"], ["com", "bucher_sechoir"], ["com", "sechoir_planches"], ["com", "abri_buches"], ["com", "chevalet_buches"], ["com", "chariot_buches"], ["calc", "poele_masse"], ["fiche", "a_rocket"]])
      + bloc("5. La nourriture : cultiver, protéger, conserver", "Un potager bien paillé de 50 à 100 m² couvre une grande partie des légumes d'une famille en saison ; la serre allonge la saison de 2 mois de chaque côté, la conservation fait le reste de l'année.", [["calc", "potager_surface"], ["jardin", "potager"], ["jardin", "calendrier"], ["com", "serre_bois"], ["com", "serre_adossee"], ["com", "chassis_culture"], ["com", "serre_bioclimatique"], ["com", "table_semis_chauffee"], ["elec", "e_serre"], ["p3d", "abri_sonde"], ["com", "sechoir_solaire"], ["com", "clayette_fruits"], ["com", "garde_manger"], ["com", "armoire_conserves"], ["elec", "e_congelateur"], ["com", "cave_legumes_enterree"], ["elec", "e_ventil_cave"], ["com", "silo_grains"], ["com", "fumoir_froid"], ["com", "cuisine_ete"], ["fiche", "a_zeer"], ["jardin", "fruitiers"]])
      + bloc("6. Boucler les cycles : compost, poules, abeilles", "Ce qui sort de la cuisine et du jardin retourne au potager ; les abeilles pollinisent le verger.", [["com", "composteur_3bacs"], ["elec", "e_compost"], ["com", "lombricomposteur"], ["com", "ruche_dadant"], ["elec", "e_ruche"], ["calc", "poules"], ["fiche", "a_poulailler"], ["elec", "e_porte_poulailler"], ["elec", "e_poulailler_web"], ["elec", "e_poulailler_securite"], ["com", "poulailler_mobile_solaire"], ["com", "reserve_eau_poulailler"], ["elec", "e_ruche_lora"]])
      + `<div class="note"><b>Règles utiles :</b> eau de pluie à l'intérieur (WC) : réseau séparé et signalé, jamais relié à l'eau de ville, déclaration en mairie si elle part à l'égout. Panneaux solaires branchés sur une maison raccordée : déclaration à Enedis. Tout ce qui touche au 230 V : électricien ou matériel certifié.</div>`);
  }
  // partie « Programme » d'un montage : étapes pas à pas, bibliothèques, boutons copier / .ino, programme(s) ;
  // la même dans la fiche du montage et dans Mes projets (guide : lien « Comment téléverser ? » de la fiche)
  const PRE = `<pre style="background:#1e1e1e;color:#e6e6e6;padding:10px;border-radius:8px;overflow:auto;font-size:12px;line-height:1.35;max-height:60vh">`;
  // Wi-Fi choisi pour ce montage (wifi.js) : écrit dans le programme qui sort de l'appli, masqué à l'écran
  const wifiDe = (kit) => (kit && window.WIFI ? WIFI.choisi(kit.p || {}) : null);
  const codeVu = (c, kit) => (window.WIFI ? WIFI.affiche(c, wifiDe(kit)) : c);
  const codeSortie = (c, kit) => (window.WIFI ? WIFI.dansProgramme(c, wifiDe(kit)) : c);
  function programmeHTML(e, kit, guide) {
    if (!e.code) return "";
    const reg = kit && KIT.progHTML ? KIT.progHTML(e.id, kit, !guide) : "";
    let h = `<h3>Programme</h3>${reg}${kit && kit.B.wifi ? `<p class="muted noprint" style="font-size:13.5px;margin:6px 0">📡 L'état de cet appareil se lit de partout dans <a href="#" data-vapp>Mes appareils</a> : il y est ajouté quand tu copies ou télécharges son programme.</p>` : ""}${progResume(e, kit, !!reg)}${(e.biblio || []).length ? biblioLigne(e.biblio) : `<p class="muted">Aucune bibliothèque à installer.</p>`}<div class="btns noprint"><button class="btn" id="eCopy" data-copprog="1">📋 Copier tout le programme</button><button class="btn sec" id="eIno">Télécharger le fichier .ino</button>${guide ? `<a href="#" id="eGuide">Comment téléverser ?</a>` : ""}</div><p id="progMsg" class="muted noprint" aria-live="polite" style="margin:4px 0"></p><div class="codebox"><button class="codecop noprint" data-copprog="1" title="Copier tout le programme">📋 Copier</button>${PRE}<code>${esc(codeVu(e.code, kit))}</code></pre></div>`;
    if (e.code2) h += `<h3>${esc(e.titre2 || "Programme 2")}</h3>${(e.biblio2 || []).length ? `<p>Bibliothèques : <b>${esc(e.biblio2.join(", "))}</b>.</p>` : ""}<div class="btns noprint"><button class="btn" id="eCopy2" data-copprog="2">📋 Copier tout ce programme</button><button class="btn sec" id="eIno2">Télécharger le fichier .ino</button></div><div class="codebox"><button class="codecop noprint" data-copprog="2" title="Copier tout ce programme">📋 Copier</button>${PRE}<code>${esc(codeVu(e.code2, kit))}</code></pre></div>`;
    return h;
  }
  // bibliothèques du programme : celles déjà installées (cochées dans « Programmer pas à pas ») sont signalées
  function biblioLigne(L) {
    const bI = store.get("ac_install", {}).biblio || {}, LB = window.PROG && PROG.libsDe ? PROG.libsDe(L) : [], d = LB.filter((x) => bI[x.cle]);
    return `<p>Bibliothèques utilisées (Arduino IDE › Outils › Gérer les bibliothèques) : <b>${esc(L.join(", "))}</b>${d.length ? ` <span class="muted">— déjà installée${d.length > 1 ? "s" : ""} ✔ : ${esc(d.map((x) => x.cle).join(", "))}</span>` : ""}.</p>`;
  }
  function bindProgramme(e, kit) {
    if (!$("#eCopy")) return; const M = () => $("#progMsg") || $("#msg");
    const cartesIci = kit && window.PROG ? PROG.cartesDe(kit.B).map((c) => c.k) : [carteCle(e)].filter(Boolean), espIci = cartesIci.some((k) => k !== "nano");
    const noterFait = () => { const I = store.get("ac_install", {}); I.faits = I.faits || {}; I.faits[e.id] = { t: Date.now(), titre: String(e.titre || e.id).split(" (")[0], cartes: cartesIci, biblio: (e.biblio || []).concat(e.biblio2 || []) }; store.set("ac_install", I); };
    const reaff = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };
    const majInst = (f) => { const I = store.get("ac_install", {}); I.ports = I.ports || {}; I.biblio = I.biblio || {}; f(I, Date.now()); store.set("ac_install", I); reaff(); };
    $app.querySelectorAll("[data-inst]").forEach((b) => b.onclick = (ev) => { ev.preventDefault(); const a = b.dataset.inst;
      if (a === "non") { S.instNon = true; reaff(); return; }
      majInst((I, t) => {
        if (a === "raz") { delete I.ide; delete I.esp32; I.ports = {}; I.biblio = {}; S.instNon = true; return; }
        I.ide = I.ide || t;
        if (a === "tout") { if (espIci) I.esp32 = I.esp32 || t; cartesIci.forEach((k) => { I.ports[k] = I.ports[k] || t; }); }
        if (a === "avant") programmesFaits(e.id).forEach((p) => { (p.cartes || []).forEach((k) => { I.ports[k] = I.ports[k] || t; if (k !== "nano") I.esp32 = I.esp32 || t; }); PROG.libsDe(p.biblio).forEach((x) => { I.biblio[x.cle] = I.biblio[x.cle] || t; }); });
      }); });
    $app.querySelectorAll("[data-instk]").forEach((cb) => cb.onchange = () => majInst((I, t) => { const k = cb.dataset.instk;
      if (k === "ide" || k === "esp32") { if (cb.checked) I[k] = t; else delete I[k]; }
      else if (/^port:/.test(k)) k.slice(5).split(",").forEach((c) => { if (cb.checked) I.ports[c] = t; else delete I.ports[c]; }); }));
    $app.querySelectorAll("[data-instlib]").forEach((cb) => cb.onchange = () => majInst((I, t) => { if (cb.checked) I.biblio[cb.dataset.instlib] = t; else delete I.biblio[cb.dataset.instlib]; }));
    // programme d'un montage connecté qui sort de l'appli : l'appareil est ajouté à « Mes appareils »
    const inscrire = (deux) => { const k = kit && kit.B && kit.B.wifi && (kit.B.codeWifi === "code2") === !!deux ? kit : null; return k && k.B.appliSujet && !/^a-regler/.test(k.B.appliSujet) ? appareilAjoute(k.B.appliSujet, e.id, e.titre) : false; };
    $app.querySelectorAll("[data-copprog]").forEach((b) => b.onclick = async () => {
      const deux = b.dataset.copprog === "2", code = deux ? e.code2 : e.code, ok = await copierTexte(codeSortie(code, kit)), m = M(); b.dataset.lab = b.dataset.lab || b.textContent;
      const nouv = ok && inscrire(deux); if (ok) { noterFait(); evolution("copie", code); }
      const w = window.WIFI && WIFI.aWifi(code) ? wifiDe(kit) : null, wtxt = w ? " Wi-Fi « " + w.lieu + " » inclus." : "";
      if (ok) { b.textContent = "✔ Copié"; clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = b.dataset.lab; }, 2500); toast((nouv ? "Programme copié ✔ Ajouté à « Mes appareils »." : "Programme copié ✔") + wtxt + " Dans Arduino IDE : Fichier › Nouveau croquis, puis Ctrl+A et Ctrl+V", 5000); }
      else toast("Copie impossible ici : utilise « Télécharger le fichier .ino »", 5000);
      if (m) m.textContent = ok ? "Programme copié : dans Arduino IDE, Ctrl+A puis Ctrl+V." : "Copie impossible : télécharge le fichier .ino."; });
    const nom = String(e.id || "programme").replace(/^e_/, "");
    $("#eIno").onclick = () => { inscrire(false); noterFait(); evolution("ino", e.code); dlFile(nom + ".ino", codeSortie(e.code, kit), "text/plain", M()); };
    if ($("#eIno2")) $("#eIno2").onclick = () => { inscrire(true); noterFait(); dlFile(nom + "_2.ino", codeSortie(e.code2, kit), "text/plain", M()); };
    // projet de Mes projets : chaque programme qui sort est noté dans l'historique du projet (et rangé dans son dossier sur le PC)
    function evolution(quoi, code) { if (e.projetUid && window.projetEvolution) projetEvolution(e.projetUid, quoi, code, kit); }
    if ($("#eGuide")) $("#eGuide").onclick = (ev) => { ev.preventDefault(); S.sel = CAT.find((c) => c.src === "elec" && c.id === "e_guide"); render(); window.scrollTo(0, 0); };
  }
  // carte(s) programmable(s) d'un montage : blocs du kit, sinon d'après la carte annoncée et le programme
  function carteCle(e) {
    const t = String(e.carte || ""), c = String(e.code || "");
    if (/ESP32-?CAM/i.test(t)) return "espcam"; if (/TTGO|LoRa32/i.test(t)) return "ttgo";
    if (/^ESP32/i.test(t) || /#include\s*<(WiFi|WebServer|HTTPClient|Preferences|BLE|esp_)/.test(c)) return "esp32";
    if (/Nano|Uno|^Arduino/i.test(t)) return "nano"; return /ESP32/i.test(t) ? "esp32" : "";
  }
  // montages déjà programmés (ou enregistrés) : servent à proposer « déjà installé ? » pour un nouveau montage
  function programmesFaits(courant) {
    const I = store.get("ac_install", {}), vus = new Map();
    Object.entries(I.faits || {}).forEach(([id, f]) => vus.set(id, { id, titre: f.titre || id, cartes: f.cartes || [], biblio: f.biblio || [] }));
    const ajoute = (id, params, titre) => { if (!id || vus.has(id) || !window.KIT || !KIT.KITS[id] || !window.PROG) return; try { const k = KIT.calc(id, params || {}); vus.set(id, { id, titre: titre || (((window.ELEC || []).find((x) => x.id === id) || {}).titre) || id, cartes: PROG.cartesDe(k.B).map((c) => c.k), biblio: (k.biblio || []).concat(k.B.biblio2 || []) }); } catch (er) { /* montage disparu */ } };
    store.get("ac_projets", []).forEach((p) => { if (p.type === "elec") ajoute(p.id, p.params, nomCourtProjet(p)); });
    store.get("ac_appareils", []).forEach((a) => { if (a.kit) ajoute(a.kit, store.get("ac_kits", {})[a.kit], a.nom); });
    return [...vus.values()].filter((x) => x.id !== courant);
  }
  // ce qui manque pour ce montage : composants (liste de courses), logiciels, bibliothèques, matériel de câblage
  function manqueHTML(e, kit) {
    if (!window.PROG) return "";
    const I = store.get("ac_install", {}), ks = PROG.cartesDe(kit.B).map((c) => c.k), esp = ks.some((k) => k !== "nano"), soft = [];
    if (!ks.length) return "";
    if (!I.ide) soft.push("Arduino IDE 2"); if (esp && !I.esp32) soft.push("cartes ESP32");
    const LB = PROG.libsDe(kit.biblio, kit.B.biblio2), bI = I.biblio || {}, manq = LB.filter((x) => !bI[x.cle]), mat = I.mat || {};
    const matM = [["plaque", "plaque d'essai"], ["dupontMF", "fils Dupont mâle-femelle"], ["straps", "straps"], ["usb", "câble USB de données"]].filter(([k]) => !mat[k]).map((x) => x[1]);
    return `<ul class="manque"><li>💻 Logiciels : ${soft.length ? `à installer : <b>${esc(soft.join(", "))}</b> <a href="#" data-vprog>→ déjà fait ?</a>` : "✔ déjà installés"}</li>` +
      `<li>📚 Bibliothèques : ${!LB.length ? "aucune" : manq.length ? `à ajouter : <b>${esc(manq.map((x) => x.cle).join(", "))}</b>${LB.length > manq.length ? ` (${LB.length - manq.length} déjà installée${LB.length - manq.length > 1 ? "s" : ""} ✔)` : ""}` : "✔ toutes déjà installées"}</li>` +
      `<li>🔌 Câblage d'essai : ${matM.length ? `à prévoir : ${esc(matM.join(", "))} <a href="#" data-vcab>→ détails</a>` : "✔ plaque, fils et câble déjà à toi"}</li></ul>`;
  }
  function progResume(e, kit, reglages) {
    if (!window.PROG || !PROG.pasApasHTML) return "";
    const code = String(e.code || ""), cles = kit ? PROG.cartesDe(kit.B).map((c) => c.k) : [carteCle(e)];
    return PROG.pasApasHTML({ cartes: cles, vitesse: (code.match(/Serial\.begin\((\d+)\)/) || [])[1], biblio: e.biblio, biblio2: e.biblio2, deux: !!e.code2, titre2: e.titre2, reglages: !!reglages,
      inst: store.get("ac_install", {}), avant: programmesFaits(e.id), courant: e.id, instNon: !!S.instNon,
      wifi: ((code.match(/const char\* (WIFI_NOM|WIFI_SSID) = /) || [])[1] ? [code.match(/const char\* (WIFI_NOM|WIFI_SSID) = /)[1], (code.match(/const char\* (WIFI_MDP|WIFI_PASS) = /) || [])[1] || ""] : (code.match(/WiFi\.begin\(\s*([A-Za-z_]\w*)\s*,\s*([A-Za-z_]\w*)\s*\)/) || []).slice(1)),
      wifiChoisi: (() => { const w = window.WIFI && WIFI.aWifi(code) ? wifiDe(kit) : null; return w ? { lieu: w.lieu, ssid: w.ssid } : null; })(), wifiGere: !!window.WIFI,
      ntfy: /\bNTFY_SUJET\b/.test(code), appli: !!(kit && kit.B.wifi), ble: /#include <BLEDevice\.h>/.test(code) });
  }
  function renderGuideProg() {
    const K = PROG.CARTES;
    pageShell("Programmer les cartes", `<div class="muted">Électronique · guide</div><h2>Programmer les cartes des montages</h2><p class="lead">Bonne nouvelle : pour presque tous les montages, <b>aucun programmateur spécial</b> n'est nécessaire. L'Arduino Nano et les cartes ESP32 ont leur convertisseur USB intégré : un câble USB de données et le logiciel gratuit Arduino IDE suffisent. Seule l'ESP32-CAM (radar) demande une petite carte de programmation à quelques euros.</p>
      <h3>Récapitulatif</h3><div class="tw"><table><tr><th>Carte</th><th>Programmateur</th><th>Pilote</th><th>Montages</th><th>Coût en plus</th></tr>${Object.keys(K).map((k) => `<tr><td><b>${esc(K[k].nom)}</b></td><td>${k === "espcam" ? "ESP32-CAM-MB (ou adaptateur USB-série 3,3 V)" : "aucun (câble USB)"}</td><td>${esc(K[k].pilote)}</td><td>${esc(K[k].usage || "")}</td><td>${esc(K[k].cout)}</td></tr>`).join("")}</table></div>
      <h3>Logiciels à télécharger</h3>${PROG.logicielsHTML()}
      <h3>Installer une fois pour toutes (≈ 15 min)</h3><ol><li>Installer <b>Arduino IDE 2</b> depuis arduino.cc.</li><li>Fichier › Préférences › « URL de gestionnaire de cartes supplémentaires » : coller <code>${esc(PROG.URL_ESP32)}</code>.</li><li>Outils › Carte › Gestionnaire de cartes : installer <b>« esp32 » par Espressif</b> en choisissant la <b>dernière version 3.3.x</b> dans la liste (ex. 3.3.12 ; si une version 4.x apparaît, ne pas la prendre : pas encore validée pour ces programmes) ; « Arduino AVR Boards » (Nano) est déjà là.</li><li>Brancher la carte : si aucun nouveau port n'apparaît dans Outils › Port, installer le pilote de la puce USB (nom écrit sur la petite puce près de la prise) : CP2102 → « CP210x » (silabs.com) ; CH340 → CH341SER, CH9102 → CH343SER (wch-ic.com).</li><li>Pour chaque montage : Outils › Gérer les bibliothèques, installer celles listées sous le programme.</li></ol>
      <h3>Carte par carte</h3>${Object.keys(K).map((k) => PROG.carteHTML(k)).join("")}
      <h3>Sur un circuit imprimé ou une carte maison</h3><ul><li>La carte programmable est sur <b>barrettes femelles</b> : on peut la retirer pour la programmer au calme, ou la programmer en place par sa prise USB.</li><li>Si la carte est alimentée par le montage (12 V → 5 V) ET par l'USB en même temps, ce n'est pas gênant pour la Nano et l'ESP32 DevKit (diode de protection), mais <b>débrancher les moteurs / pompes</b> pendant l'envoi : une broche peut s'agiter au démarrage.</li><li>Les cartes reliées par câble (FireBeetle, LilyGO) se programment toujours par leur propre prise USB.</li></ul>
      <h3>Composants nus (pour aller plus loin)</h3><ul><li>Microcontrôleur ATmega328P seul (sans carte Arduino) : programmateur <b>USBasp</b> (≈ 5 €) ou une Nano en « Arduino as ISP », pour graver le bootloader puis le programme.</li><li>Puces ESP32 nues sur un circuit imprimé maison : adaptateur USB-série 3,3 V (≈ 5 à 8 €) relié à TX/RX/GPIO0/EN.</li><li>Les montages de l'appli n'en ont pas besoin : ils utilisent des cartes toutes faites.</li></ul>`);
  }
  function renderGuideCarte() {
    pageShell("Fabriquer ses cartes", `<div class="muted">Électronique · guide</div><h2>Fabriquer ses cartes électroniques</h2><p class="lead">La plaque d'essai sert à essayer ; pour un montage qui va vivre des années dans un coffret, une carte soudée est plus fiable (plus de faux contacts), plus compacte et moins chère. Trois niveaux, du plus simple au plus pro.</p>
      <h3>1. Plaque à pastilles + modules (le plus simple)</h3><p>Chaque montage de l'appli a un bouton <b>« Câblage d'essai, carte maison, circuit imprimé »</b> : d'abord le plan sur plaque d'essai sans soudure (ou en volant) pour tester, puis la carte soudée : plan d'implantation, liste des liaisons fil à fil et matériel. La carte Arduino / ESP32 et les petits modules (écran, horloge, driver…) se branchent sur des barrettes femelles, les fils extérieurs arrivent sur des borniers à vis.</p><ul><li><b>Plaque à pastilles</b> (chaque trou isolé) : liaisons par fils sous la plaque, la plus souple. <b>Plaque à bandes</b> (Veroboard) : les bandes de cuivre font les liaisons, on les coupe au foret de 4 mm entre deux composants ; plus rapide, plus d'attention.</li><li>Rails : une bande +5 V et une bande GND le long des bords (fil nu étamé), tout le monde s'y raccorde.</li><li>Ordre : barrettes et borniers d'abord (les plus bas), puis résistances, condensateurs, puis les fils ; un fil par liaison, cocher la liste au fur et à mesure.</li></ul>
      <h3>2. Composants traversants ou CMS</h3><ul><li><b>Traversant</b> (résistances à pattes, boîtiers DIP) : le plus facile, fer à souder 60 W régulé, panne biseau 2 mm, étain 0,8 mm avec flux.</li><li><b>CMS à la main</b> : faisable jusqu'au boîtier 0805 (2 × 1,25 mm) et SOIC (circuits à pattes au pas de 1,27 mm) avec une panne fine, du flux en seringue, une pince brucelles et une loupe. Méthode : étamer une pastille, poser le composant à la pince, souder ce côté, puis l'autre.</li><li>Plus petit (0402, QFN sans pattes) : station à air chaud ou plaque chauffante et pâte à braser ; ou faire assembler par le fabricant.</li><li>Les modules restent des modules (ESP32, radar, lecteur de puce) : on les soude ou les enfiche sur la carte, comme tout le monde.</li></ul>
      <h3>3. Vrai circuit imprimé</h3><p><b>Déjà prêt pour les montages de l'appli</b> : chaque montage a son circuit imprimé, par niveau (schéma, circuit placé et routé en 2 couches, plan de masse, contrôle des règles, Gerber à envoyer au fabricant, nomenclature avec références). Composants traversants, borniers à vis, carte programmable sur barrettes femelles. Dans le montage : bouton « Câblage d'essai, carte maison, circuit imprimé », section 3, « Télécharger les fichiers du circuit imprimé ». Pour commander : envoyer le fichier « …_gerbers_pour_fabricant.zip » au fabricant, 2 couches, 1,6 mm, quantité 5.</p><p>Pour dessiner sa propre carte :</p><ol><li><b>KiCad</b> (gratuit, en français) : schéma → empreintes → routage → fichiers de fabrication (Gerber + perçage).</li><li>Fabricants en ligne : JLCPCB, PCBWay (Chine, quelques euros les 5 cartes, plus le port, 1 à 2 semaines) ; Aisler (Allemagne, plus cher, plus rapide). Ils peuvent aussi poser les CMS (assemblage) à partir de la liste des composants.</li><li>Règles de base : pistes d'alimentation 0,8 à 1 mm, signaux 0,3 mm, plan de masse sur la face du dessous, condensateur 100 nF au plus près de chaque circuit, trous de fixation M3 aux coins.</li><li>Avant de commander : vérification des règles (DRC) dans KiCad, impression à l'échelle 1 pour poser les vrais composants dessus.</li></ol>
      <h3>Contrôle avant la mise sous tension</h3><ul><li>Inspection à la loupe : ponts d'étain, soudures « sèches » (ternes, en boule).</li><li>Multimètre en continuité : aucune liaison entre +5 V et GND, ni entre +12 V et +5 V.</li><li>Première mise sous tension SANS la carte programmable ni les modules, alimentation de labo limitée à 100 mA : vérifier 5,0 V et 3,3 V aux bons endroits ; puis insérer les cartes.</li></ul>
      <h3>Ce qu'on ne fait pas sur une carte maison</h3><ul><li>Pas de 230 V sur une plaque à pastilles : les modules secteur (relais, contacteurs, PZEM, alimentations) restent des modules certifiés, sur rail, dans le coffret.</li><li>Pas de forts courants (plus de 2 à 3 A) par les pastilles : fils dimensionnés ou modules de puissance.</li></ul>
      <h3>Matériel pour démarrer</h3><ul><li>Fer à souder régulé 60–80 W (ex. station type Weller, Hakko, ou fer à panne T12), panne biseau 2 mm et panne fine.</li><li>Étain 0,8 mm avec flux, flux en seringue, tresse à dessouder, pompe à dessouder.</li><li>Pince coupante fine, pince brucelles, loupe ou lampe-loupe, support « troisième main ».</li><li>Plaques à pastilles 160 × 100 (RS 100-4334), barrettes femelles sécables, borniers à vis pas 5,08, fil monobrin AWG 24 en 4 couleurs.</li></ul>`);
  }
  function renderElecGuide() {
    pageShell("Programmer une carte", `<div class="muted">Électronique · guide</div><h2>Programmer une carte Arduino / ESP32</h2><p class="lead">Tout est gratuit ; il faut un ordinateur (Windows, Mac ou Linux) et un câble USB qui transmet les données (pas un câble de charge seule).</p>
      <h3>1. Installer le logiciel</h3><ol><li>Télécharger <b>Arduino IDE 2</b> sur arduino.cc (rubrique Software) et l'installer.</li><li>Si la carte n'apparaît pas dans Outils › Port : installer le pilote de sa puce USB (nom écrit sur la petite puce près de la prise) : CP2102 → « CP210x » (silabs.com) ; CH340 → CH341SER, CH9102 → CH343SER (wch-ic.com).</li></ol>
      <h3>2. Ajouter les cartes ESP32 (une seule fois)</h3><ol><li>Fichier › Préférences › « URL de gestionnaire de cartes supplémentaires » : coller <code>https://espressif.github.io/arduino-esp32/package_esp32_index.json</code></li><li>Outils › Carte › Gestionnaire de cartes : chercher <b>esp32</b> (Espressif), choisir la <b>dernière version 3.3.x</b> dans la liste, puis Installer (ex. 3.3.12 ; pas une 4.x : les programmes de l'appli sont écrits pour la 3.x).</li></ol>
      <h3>3. Choisir la carte et le port</h3><ul><li>Arduino Nano clone : carte « Arduino Nano », processeur « ATmega328P (Old Bootloader) » si le téléversement échoue.</li><li>ESP32 : carte « ESP32 Dev Module ».</li><li>Outils › Port : celui qui apparaît quand on branche la carte.</li></ul>
      <h3>4. Bibliothèques</h3><p>Outils › Gérer les bibliothèques : chercher et installer celles indiquées sur la fiche du montage (ex. « Adafruit NeoPixel », « Adafruit SSD1306 » : accepter l'installation des dépendances).</p>
      <h3>5. Téléverser</h3><ol><li>Coller le programme copié depuis l'appli (ou ouvrir le fichier .ino).</li><li>Bouton → (Téléverser). Sur certains ESP32, maintenir le bouton BOOT au moment de « Connecting… ».</li><li>Outils › Moniteur série (vitesse indiquée dans le programme : 9600 ou 115200) pour lire les valeurs et calibrer.</li></ol>
      <h3>Dépannage</h3><ul><li>« Port introuvable » : autre câble USB (de données), pilote CP210x, CH340 ou CH9102.</li><li>Écran OLED noir : adresse 0x3C ou 0x3D ; vérifier SDA/SCL.</li><li>Capteur « non trouvé » : alimentation 3,3 V vs 5 V, câblage SDA/SCL inversé.</li></ul>`);
  }
  function renderStlView() {
    pageShell("Ouvrir un fichier 3D", `<div class="muted">Impression 3D · visionneuse hors ligne</div><h2>Ouvrir mon fichier STL / 3MF</h2><p class="lead">Le fichier reste sur ton appareil : rien n'est envoyé.</p><div class="btns noprint"><button class="btn" id="stlO">Choisir un fichier .stl ou .3mf</button><input type="file" id="stlF" accept=".stl,.3mf,model/stl,model/3mf" hidden></div><div id="stlR"></div>`);
    $("#stlO").onclick = () => $("#stlF").click();
    $("#stlF").onchange = async () => { const f = $("#stlF").files[0], el = $("#stlR"); if (!f) return; el.innerHTML = `<p><span class="spin"></span>Lecture…</p>`;
      try { const buf = await f.arrayBuffer(), tris = /\.3mf$/i.test(f.name) ? await PRINT3D.lire3MF(buf) : PRINT3D.lireSTL(buf); if (!tris.length) throw new Error("aucun triangle trouvé");
        let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; tris.forEach((t) => t.forEach((q) => { for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], q[i]); mx[i] = Math.max(mx[i], q[i]); } }));
        const vol = Math.abs(tris.reduce((s0, [a, b, c]) => s0 + (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6, 0)), bb = mx.map((v, i) => v - mn[i]), step = Math.max(1, Math.ceil(tris.length / 20000)), show = tris.filter((t, i) => i % step === 0);
        const petit = Math.max(...bb) < 5, grand = Math.max(...bb) > 1000;
        el.innerHTML = `<div class="views" style="text-align:center">${PRINT3D.apercu({ tris: show.length > 6000 ? show.filter((t, i) => i % Math.ceil(show.length / 6000) === 0) : show }, 640, 320)}</div><p><b>${esc(f.name)}</b> · ${tris.length.toLocaleString("fr-FR")} triangles</p><p><b>Dimensions :</b> ${bb.map((x) => (Math.round(x * 10) / 10).toString().replace(".", ",")).join(" × ")} mm · <b>Volume :</b> ${(Math.round(vol / 100) / 10).toString().replace(".", ",")} cm³ · <b>Filament :</b> ≈ ${Math.max(1, Math.round(vol / 1000 * 1.24 * 0.6))} g de PLA (remplissage ~30 %)</p>${petit ? `<div class="warn">Très petit : le fichier est peut-être en mètres ou en pouces (×25,4) : vérifier l'échelle dans le trancheur.</div>` : ""}${grand ? `<div class="warn">Plus d'un mètre : le fichier est peut-être en micromètres / dixièmes : vérifier l'échelle.</div>` : ""}${Math.max(bb[0], bb[1]) > 220 && !grand ? `<div class="lim">Plus grand que 220 mm : vérifier le plateau de ton imprimante ou découper le modèle dans le trancheur.</div>` : ""}${step > 1 ? `<p class="muted">Aperçu simplifié (1 triangle sur ${step}).</p>` : ""}<div class="btns"><button class="btn sec" id="stlV">Vue 3D</button></div>`;
        $("#stlV").onclick = () => VIEW3D.open({ titre: f.name, tris: show.map((t) => ({ p: t, c: "#f0a24a", g: 0, nom: f.name })) });
      } catch (e) { el.innerHTML = `<p class="ko">Fichier illisible : ${esc(e.message)}</p>`; } };
  }
  function lienP3D(txt) {
    if (!window.PRINT3D) return ""; const ids = PRINT3D.pour(txt); if (!ids.length) return "";
    return `<h3>À imprimer en 3D pour ce projet</h3>` + ids.map((id) => { const i = CAT.findIndex((c) => c.src === "p3d" && c.id === id); return i < 0 ? "" : `<div class="match" data-li="${i}">${PRINT3D.apercu(PRINT3D.calc(id, {}), 140, 100)}<div><b>${esc(CAT[i].g.titre)}</b><br><span class="muted">${esc(CAT[i].g.resume)}</span></div></div>`; }).join("");
  }
  // ---------- calculateurs ----------
  function renderCalc(c) {
    const v = S.params || {};
    const champs = c.champs.map((f) => `<label style="font-size:13px">${esc(f.label)}${f.unit ? ` (${esc(f.unit)})` : ""}</label>` + (f.options ? `<select data-cc="${f.id}">${f.options.map((o) => `<option value="${esc(o[0])}" ${String(v[f.id] != null ? v[f.id] : f.def) === o[0] ? "selected" : ""}>${esc(o[1])}</option>`).join("")}</select>` : `<input data-cc="${f.id}" type="number" inputmode="decimal" value="${esc(v[f.id] != null ? v[f.id] : f.def)}">`)).join("");
    pageShell(c.titre, `<div class="muted">Calculateur gratuit · hors ligne</div><h2>${esc(c.titre)}</h2><p class="lead">${esc(c.resume)}</p><div class="sform noprint">${champs}</div><div id="cres">${calcRender(c, v)}</div>`);
    document.querySelectorAll("[data-cc]").forEach((i) => { i.oninput = i.onchange = () => { S.params[i.dataset.cc] = i.value; $("#cres").innerHTML = calcRender(c, S.params); }; });
  }
  // ---------- jardinage ----------
  function zone() { return store.get("ac_zone", "plaine"); }
  function zoneSel() { return `<div class="param"><label>Ma région (décale les dates)</label><select id="zone" style="width:100%;padding:8px">${JD.ZONES.map((z) => `<option value="${z[0]}" ${zone() === z[0] ? "selected" : ""}>${esc(z[1])}</option>`).join("")}</select></div>`; }
  const moisTxt = (a) => a && a.length ? a.map((m) => JD.MOIS[m - 1]).join(", ") : "—";
  function tailleMois(t) { const m = []; if (/hiver|janvier|février|fin d'hiver/i.test(t)) m.push(12, 1, 2); if (/floraison/i.test(t)) m.push(3, 4); if (/été|après (la )?récolte|fin d'été/i.test(t)) m.push(7, 8, 9); return m; }
  function renderJardin(id) {
    const z = zone(), LEG = JD.LEG.map((l) => JD.legume(l, z));
    let h = "";
    if (id === "potager") {
      h += `<div class="muted">Jardinage</div><h2>Créer son potager — guide du débutant</h2><p class="lead">Tout ce qu'il faut savoir pour une première saison réussie, avec les meubles et outils que tu peux fabriquer.</p>`;
      JD.GUIDE.forEach(([t, d]) => { h += `<h3>${esc(t)}</h3><p>${esc(d)}</p>`; });
      h += `<h3>Rotation sur 4 ans</h3><div class="tw"><table><tr><th>Planche</th><th>Année 1</th><th>Année 2</th><th>Année 3</th><th>Année 4</th></tr>` +
        ["Légumes-fruits (tomate, courge…) + compost", "Légumes-feuilles (chou, salade, poireau…)", "Légumes-racines (carotte, oignon, betterave…)", "Légumineuses (pois, haricot, fève)"].map((_, i, a) => `<tr><td>${i + 1}</td>${[0, 1, 2, 3].map((y) => `<td>${esc(a[(i + y) % 4])}</td>`).join("")}</tr>`).join("") + `</table></div>`;
      h += `<div class="note">Calendrier de semis/récolte et fiches de chaque légume : guide « Calendrier du potager ». Arbres fruitiers : guide « Arbres et petits fruits ».</div>`;
      h += lienCards(JD.OUTILS_JARDIN) + lienCards(["plantoir"]) ;
      return pageShell("Créer son potager", h);
    }
    if (id === "calendrier") {
      const m0 = S.mois || new Date().getMonth() + 1;
      h += `<div class="muted">Jardinage</div><h2>Calendrier du potager</h2><div class="noprint">${zoneSel()}</div>`;
      h += `<div class="param noprint"><label>Mois</label><select id="mois" style="width:100%;padding:8px">${JD.MOIS.map((m, i) => `<option value="${i + 1}" ${m0 === i + 1 ? "selected" : ""}>${m}</option>`).join("")}</select></div>`;
      const at = (k) => LEG.filter((l) => l[k].includes(m0)).map((l) => l.nom);
      h += `<h3>Ce mois-ci (${JD.MOIS[m0 - 1]})</h3><div class="tw"><table><tr><th>À faire</th><th>Légumes</th></tr><tr><td>Semer sous abri</td><td>${esc(at("abri").join(", ") || "—")}</td></tr><tr><td>Semer en place</td><td>${esc(at("place").join(", ") || "—")}</td></tr><tr><td>Planter / repiquer</td><td>${esc(at("plant").join(", ") || "—")}</td></tr><tr><td>Récolter</td><td>${esc(at("recolte").join(", ") || "—")}</td></tr>` +
        `<tr><td>Arbres : planter</td><td>${esc(JD.ARB.filter((a) => a.plant.includes(m0)).map((a) => a.nom).join(", ") || "—")}</td></tr><tr><td>Arbres : tailler</td><td>${esc(JD.ARB.filter((a) => tailleMois(a.taille).includes(m0)).map((a) => a.nom).join(", ") || "—")}</td></tr><tr><td>Arbres : récolter</td><td>${esc(JD.ARB.filter((a) => a.recolte.includes(m0)).map((a) => a.nom).join(", ") || "—")}</td></tr></table></div>`;
      h += `<h3>Calendrier annuel</h3><p class="muted">A = semis sous abri · S = semis en place · P = plantation · R = récolte. ${z !== "plaine" ? "Dates décalées pour ta région (sauf semis sous abri)." : ""}</p><div class="tw"><table class="cal"><tr><th>Légume</th>${JD.MOIS.map((m) => `<th>${m.slice(0, 3)}</th>`).join("")}</tr>` +
        LEG.map((l) => `<tr><td>${esc(l.nom)}</td>${JD.MOIS.map((_, i) => { const m = i + 1, t = [l.abri.includes(m) ? "A" : "", l.place.includes(m) ? "S" : "", l.plant.includes(m) ? "P" : "", l.recolte.includes(m) ? "R" : ""].join(""); const cl = t.includes("R") ? "cR" : t.includes("P") ? "cP" : t.includes("S") ? "cS" : t.includes("A") ? "cA" : ""; return `<td class="${cl}">${t}</td>`; }).join("")}</tr>`).join("") + `</table></div>`;
      h += `<h3>Fiches de culture</h3>`;
      LEG.forEach((l) => { h += `<h4>${esc(l.nom)} <span class="muted">(${esc(l.famille)})</span></h4><div class="tw"><table><tr><td>Semis sous abri</td><td>${moisTxt(l.abri)}</td></tr><tr><td>Semis en place</td><td>${moisTxt(l.place)}</td></tr><tr><td>Plantation</td><td>${moisTxt(l.plant)}</td></tr><tr><td>Récolte</td><td>${moisTxt(l.recolte)}</td></tr><tr><td>Espacement</td><td>${esc(l.esp)}</td></tr><tr><td>Besoins</td><td>${esc(l.besoins)}</td></tr><tr><td>Bons voisins</td><td>${esc(l.amis || "—")}</td></tr><tr><td>À éviter à côté</td><td>${esc(l.ennemis || "—")}</td></tr></table></div><p>${esc(l.conseils)}</p>`; });
      pageShell("Calendrier du potager", h);
      $("#zone").onchange = (e) => { store.set("ac_zone", e.target.value); renderJardin(id); };
      $("#mois").onchange = (e) => { S.mois = Number(e.target.value); renderJardin(id); };
      return;
    }
    if (id === "fruitiers") {
      h += `<div class="muted">Jardinage</div><h2>Arbres et petits fruits</h2><p class="lead">Planter, tailler, récolter, soigner sans chimie de synthèse.</p>`;
      h += `<h3>Les règles de base</h3><ul><li>Planter en « période de repos » (novembre à mars, hors gel) : trou de 60 × 60 cm, ne pas enterrer le point de greffe, tuteur côté vent, arroser 20 L même s'il pleut, pailler.</li><li>Outils de taille propres et affûtés (désinfectés à l'alcool entre 2 arbres) ; couper juste au-dessus d'un œil tourné vers l'extérieur, en biais.</li><li>Fruits à pépins (pommier, poirier) : taille d'hiver. Fruits à noyau (cerisier, prunier, abricotier) : taille légère en été, après la récolte (sinon gommose).</li><li>Supprimer d'abord le bois mort, malade, et les branches qui se croisent ou vont vers le centre : l'air et la lumière doivent passer.</li><li>Ne jamais tailler par gel ; couvrir les grosses plaies de mastic cicatrisant.</li><li>Les 3 traitements naturels de base : huile blanche ou de colza en hiver, bouillie bordelaise à la chute des feuilles (et au débourrement pour le pêcher), purins d'ortie/prêle au printemps.</li></ul>`;
      h += `<div class="tw"><table class="cal"><tr><th>Arbre</th>${JD.MOIS.map((m) => `<th>${m.slice(0, 3)}</th>`).join("")}</tr>` + JD.ARB.map((a) => `<tr><td>${esc(a.nom)}</td>${JD.MOIS.map((_, i) => { const m = i + 1, t = [a.plant.includes(m) ? "P" : "", tailleMois(a.taille).includes(m) ? "T" : "", a.recolte.includes(m) ? "R" : ""].join(""); return `<td class="${t.includes("R") ? "cR" : t.includes("T") ? "cA" : t.includes("P") ? "cP" : ""}">${t}</td>`; }).join("")}</tr>`).join("") + `</table></div><p class="muted">P = plantation · T = taille · R = récolte (plaine ; décaler de 2 à 4 semaines en montagne).</p>`;
      JD.ARB.forEach((a) => { h += `<h3>${esc(a.nom)}</h3><div class="tw"><table><tr><td>Plantation</td><td>${moisTxt(a.plant)}</td></tr><tr><td>Taille</td><td>${esc(a.taille)}</td></tr><tr><td>Récolte</td><td>${moisTxt(a.recolte)}</td></tr><tr><td>Pollinisation</td><td>${esc(a.polli)}</td></tr></table></div><h4>Soins au fil de l'année</h4><ul>${a.soins.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><div class="note"><b>Maladies et ravageurs :</b> ${esc(a.maladies)}</div>`; });
      h += lienCards(["pergola", "treillis", "echelle_deco"]);
      return pageShell("Arbres et petits fruits", h);
    }
  }

  async function renderTour() {
    const T = await loadT(), p = T[S.sel.i];
    let h = `<button class="back">← Catalogue</button><div class="panel" id="fiche"><div class="muted">Tournage · ${esc(p.cat)}</div><h2>${esc(p.titre)}</h2><p class="lead">${esc(p.usage)}</p>`;
    h += `<div class="tw"><table>${p.fiche.map((f) => `<tr><td style="width:120px"><b>${esc(f[0])}</b></td><td>${esc(f[1])}</td></tr>`).join("")}</table></div>`;
    h += `<h3>Plan coté</h3><div class="tplan">${p.svg}</div>`;
    if (p.tableau) h += `<h3>${esc(p.tableau[0])}</h3><div class="tw"><table><tr>${p.tableau[1].map((x) => `<th>${esc(x)}</th>`).join("")}</tr>${p.tableau[2].map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table></div>`;
    h += `<h3>Étapes</h3><ol>${p.etapes.map((e) => `<li>${esc(e)}</li>`).join("")}</ol><div class="note"><b>Finition :</b> ${esc(p.finition)}<br><b>Astuce :</b> ${esc(p.astuce)}</div>`;
    if (p.vues && p.vues.length) h += `<h3>Sur le tour : vues en coupe</h3><div class="vgrid">${p.vues.map((v, i) => `<figure>${v.svg}<figcaption><b>Vue ${i + 1}.</b> ${esc(v.legende.replace(/^Vue \d+ : /, ""))}</figcaption></figure>`).join("")}</div>`;
    if (p.gabarit) h += `<h3>Gabarit de la cavité</h3><div class="tplan">${p.gabarit}</div>`;
    const sc = S.tscale && S.tscale.i === S.sel.i ? S.tscale : { kL: 1, kD: 1 }, base = p.patron || (p.patrons || [])[0];
    if (base && base.pts && !p.titre.startsWith("Moulin")) {
      const L0 = Math.max(...(p.patron ? base.pts : p.patrons.flatMap((x) => x.pts)).map((q) => q[0])), D0 = Math.max(...base.pts.map((q) => q[1]));
      h += `<h3>Personnaliser les dimensions</h3><p class="muted">Change la longueur et le diamètre maxi : le patron 1:1 est recalculé ; multiplie les cotes du plan par les coefficients indiqués.</p><div class="sform"><label style="font-size:12.5px">Longueur totale (mm)</label><label style="font-size:12.5px">Diamètre maxi (mm)</label><input inputmode="numeric" id="tL" value="${R(L0 * sc.kL)}"><input inputmode="numeric" id="tD" value="${R(D0 * sc.kD)}"></div>${sc.kL !== 1 || sc.kD !== 1 ? `<div class="note">Coefficients : longueurs × ${sc.kL.toFixed(2)}, diamètres × ${sc.kD.toFixed(2)}. Ébauche à prévoir : ${R(L0 * sc.kL + 30)} mm de long, ${R(D0 * sc.kD + 6)} mm de section mini.${D0 * sc.kD > 340 ? " Attention : au-delà de Ø340, ça ne passe plus sur ton tour (Ø350 maxi)." : ""}${L0 * sc.kL > 950 ? " Attention : plus long que la distance entre pointes (1 000 mm)." : ""}</div>` : ""}`;
      if (sc.kL !== 1 || sc.kD !== 1) (p.patrons || [{ nom: "Profil", pts: p.patron.pts }]).forEach((pt) => { h += `<h3>Patron ajusté : ${esc(pt.nom)} (échelle 1)</h3><div class="tplan" data-mm="1">${patronSVG(pt.pts.map(([x, d]) => [x * sc.kL, d * sc.kD]), pt.nom + " ajusté")}</div>`; });
    }
    if (!(sc.kL !== 1 || sc.kD !== 1)) (p.patrons || []).forEach((pt) => { h += `<h3>Patron : ${esc(pt.nom)} (échelle 1)</h3><div class="tplan" data-mm="1">${pt.svg}</div>`; });
    if (p.titre.startsWith("Moulin")) h += kitMoulinHTML();
    if (p.patron && !p.titre.startsWith("Moulin") && !(sc.kL !== 1 || sc.kD !== 1)) h += `<h3>Patron du profil (échelle 1)</h3><p class="muted">Dans le PDF, ce patron est imprimé à taille réelle (${p.patron.w} × ${p.patron.h} mm, découpé en morceaux si plus long qu'une page). Imprimer à 100 %, coller sur du carton, découper : il sert de gabarit pendant le tournage.</p><div class="tplan" data-mm="1">${p.patron.svg}</div>`;
    h += `</div><div class="btns"><button class="btn" id="pdf">PDF avec patron 1:1</button><button class="btn sec" id="exp">Exporter HTML</button></div><div id="msg" class="muted"></div>`;
    $app.innerHTML = h;
    $(".back").onclick = () => { S.sel = null; render(); };
    $("#exp").onclick = () => exporter(p.titre, $("#fiche").innerHTML, $("#msg"));
    $("#pdf").onclick = () => PDFX.exportPDF(p.titre, $("#fiche"), $("#msg"));
    if (p.titre.startsWith("Moulin")) bindKit(p);
    const tl = $("#tL"), td = $("#tD");
    if (tl) { const base = p.patron || p.patrons[0], L0 = Math.max(...(p.patron ? base.pts : p.patrons.flatMap((x) => x.pts)).map((q) => q[0])), D0 = Math.max(...base.pts.map((q) => q[1]));
      const ch = () => { const kL = Math.max(0.3, Number(tl.value) / L0 || 1), kD = Math.max(0.3, Number(td.value) / D0 || 1); S.tscale = { i: S.sel.i, kL, kD }; const y = window.scrollY; renderTour().then(() => window.scrollTo(0, y)); };
      tl.onchange = ch; td.onchange = ch; }
    $app.insertAdjacentHTML("beforeend", persoHTML()); bindPerso(p.titre, p.usage);
  }
  // ---------- moulin : adapter aux cotes du kit (saisie ou photo + IA) ----------
  const KIT_DEF = { tige: 212, tete: 50, lam_d: 41, lam_p: 13, perc: 27, teton: 27, trou: 7 };
  const KIT_LAB = { tige: "Longueur de la tige (mm)", tete: "Hauteur de la tête (mm)", lam_d: "Ø du lamage (plaque de broyage)", lam_p: "Profondeur du lamage", perc: "Ø du perçage du corps", teton: "Ø du téton de la tête", trou: "Ø du trou de tige dans la tête" };
  function kit() { return Object.assign({}, KIT_DEF, store.get("ac_kit_moulin", {})); }
  function patronSVG(pts, label) {
    const L = Math.max(...pts.map((q) => q[0])), D = Math.max(...pts.map((q) => q[1])), m = 12, W = L + 2 * m, H = D + 2 * m + 14, cy = m + D / 2;
    const top = pts.map(([x, d]) => `${(m + x).toFixed(1)},${(cy - d / 2).toFixed(1)}`).join(" "), bot = pts.slice().reverse().map(([x, d]) => `${(m + x).toFixed(1)},${(cy + d / 2).toFixed(1)}`).join(" ");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W.toFixed(1)}mm" height="${H.toFixed(1)}mm" viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" font-family="Helvetica, Arial, sans-serif"><polygon points="${top} ${bot}" fill="#f3e7d3" stroke="#000" stroke-width="0.35"/><line x1="${m - 4}" y1="${cy}" x2="${m + L + 4}" y2="${cy}" stroke="#888" stroke-width="0.25" stroke-dasharray="3 1.5 0.5 1.5"/><text x="${m}" y="${(H - 3).toFixed(1)}" font-size="3.2">${label} — patron 1:1, L ${R(L)} mm. Ce trait = 50 mm</text><line x1="${(W - m - 50).toFixed(1)}" y1="${(H - 8).toFixed(1)}" x2="${(W - m).toFixed(1)}" y2="${(H - 8).toFixed(1)}" stroke="#000" stroke-width="0.5"/></svg>`;
  }
  function kitMoulinHTML() {
    const k = kit(), tot = k.tige + 3, corps = tot - k.tete, m = mode();
    let h = `<h3>Adapter à MON kit</h3><p class="muted">Saisis les cotes de ton mécanisme (notice ou emballage), ou lis-les sur une photo. Le tableau, les longueurs et le patron se recalculent.</p><div class="sform">${Object.keys(KIT_LAB).map((key) => `<label style="grid-column:1/3;font-size:12.5px;color:#5a3a1a">${esc(KIT_LAB[key])}</label><input inputmode="decimal" data-kit="${key}" value="${k[key]}" style="grid-column:1/3">`).join("")}</div>`;
    h += `<div class="noprint"><h4>Lire les cotes sur une photo du kit</h4><p class="muted">Photographie la notice ou l'emballage où les cotes sont écrites (le plus fiable), ou le mécanisme posé à côté d'un mètre ouvert. Vérifie toujours les valeurs proposées au pied à coulisse.</p><div class="btns"><button class="btn sec" id="kcam">Photo / galerie</button>${m === "cle" && key() ? `<button class="btn sec" id="kgo" ${S.kitBlob ? "" : "disabled"}>Lire les cotes (IA)</button>` : m === "claude" ? `<button class="btn sec" id="kcl" ${S.kitBlob ? "" : "disabled"}>Envoyer à l'IA</button>` : ""}</div><input type="file" id="kf" accept="image/*" hidden>${S.kitUrl ? `<img src="${S.kitUrl}" style="max-width:100%;border-radius:8px">` : ""}${m === "claude" ? `<textarea id="kcol" rows="3" placeholder="tige=195&#10;lam_d=41 ...">${esc(S.kitCol || "")}</textarea><div class="btns"><button class="btn sec" id="klire">Lire la réponse de l'IA</button></div>` : ""}${iaOn() && (!m || (m === "cle" && !key())) ? `<p class="muted">Lecture par photo : choisis ton assistant IA ou ta clé API dans Réglages.</p>` : ""}<div id="kmsg" class="muted"></div></div>`;
    h += `<h4>Cotes ajustées pour ton kit</h4><div class="tw"><table><tr><th>Élément</th><th>Cote</th></tr><tr><td>Longueur totale corps + tête</td><td>${tot} mm (tige + 3 mm)</td></tr><tr><td>Corps</td><td>${corps} mm</td></tr><tr><td>Tête</td><td>${k.tete} mm</td></tr><tr><td>Lamage sous le corps</td><td>Ø${k.lam_d} × ${k.lam_p} mm</td></tr><tr><td>Perçage du corps</td><td>Ø${k.perc} traversant</td></tr><tr><td>Téton de la tête</td><td>Ø${k.teton} × 13 mm, ajusté glissant</td></tr><tr><td>Perçage de la tête</td><td>Ø${k.trou} traversant</td></tr><tr><td>Ébauche</td><td>${Math.max(65, k.lam_d + 24)} × ${Math.max(65, k.lam_d + 24)} × ${tot + 30} mm</td></tr></table></div>`;
    const base = (S.tdata.find((x) => x.titre.startsWith("Moulin")) || {}).patron;
    if (base && base.pts) { const L0 = Math.max(...base.pts.map((q) => q[0])), sc = tot / L0; h += `<h3>Patron du profil ajusté (échelle 1)</h3><div class="tplan" data-mm="1">${patronSVG(base.pts.map(([x, d]) => [x * sc, d]), "Moulin à poivre ajusté")}</div>`; }
    return h;
  }
  function bindKit(p) {
    const rer = () => { const y = window.scrollY; renderTour().then(() => window.scrollTo(0, y)); };
    document.querySelectorAll("[data-kit]").forEach((i) => i.onchange = () => { const k = store.get("ac_kit_moulin", {}); const v = Number(String(i.value).replace(",", ".")); if (v > 0) k[i.dataset.kit] = v; store.set("ac_kit_moulin", k); rer(); });
    if ($("#kcam")) { $("#kcam").onclick = () => $("#kf").click(); $("#kf").onchange = async () => { const f = $("#kf").files[0]; if (!f) return; S.kitBlob = await toJpeg(f, 1600); S.kitUrl = URL.createObjectURL(S.kitBlob); rer(); }; }
    const PROMPT = `Photo d'un mécanisme / kit de moulin à poivre (ou de sa notice). Donne les cotes utiles en mm : longueur de la tige (tige), hauteur de tête conseillée (tete, 50 par défaut), diamètre et profondeur du lamage de la plaque de broyage (lam_d, lam_p), diamètre du perçage du corps (perc), diamètre du téton de la tête (teton), diamètre du trou de la tige dans la tête (trou). Si une cote n'est pas lisible, donne la valeur standard du type de kit reconnu et signale-le.`;
    const apply = (o) => { const k = store.get("ac_kit_moulin", {}); Object.keys(KIT_DEF).forEach((x) => { const v = Number(String(o[x] == null ? "" : o[x]).replace(",", ".")); if (v > 0) k[x] = R(v * 10) / 10; }); store.set("ac_kit_moulin", k); };
    if ($("#kgo")) $("#kgo").onclick = async () => { $("#kmsg").innerHTML = `<span class="spin"></span>Lecture…`; try { const j = await claude(PROMPT + ` Renvoie {"tige":0,"tete":50,"lam_d":0,"lam_p":0,"perc":0,"teton":0,"trou":0,"remarque":"ce qui est incertain"}`, S.kitBlob, 800); apply(j); S.kitNote = j.remarque || ""; rer(); setTimeout(() => { if ($("#kmsg")) $("#kmsg").textContent = "Cotes lues : vérifie-les. " + (S.kitNote || ""); }, 50); } catch (e) { $("#kmsg").textContent = e.message || String(e); } };
    if ($("#kcl")) $("#kcl").onclick = () => envoyerClaude({ blob: S.kitBlob, texte: PROMPT + "\nRéponds UNIQUEMENT par des lignes cle=valeur avec les clés tige, tete, lam_d, lam_p, perc, teton, trou." }, $("#kmsg"));
    if ($("#kcol")) $("#kcol").oninput = (e) => { S.kitCol = e.target.value; };
    if ($("#klire")) $("#klire").onclick = () => { const o = {}; String(S.kitCol || "").replace(/(tige|tete|lam_d|lam_p|perc|teton|trou)\s*[=:]\s*([\d.,]+)/g, (_, a, b) => { o[a] = b; }); if (!Object.keys(o).length) { $("#kmsg").textContent = "Aucune cote reconnue (format attendu : tige=195)."; return; } apply(o); rer(); };
  }

  // ---------- IA (API Claude) ----------
  const MODELES = [["claude-sonnet-5-5", "Claude Sonnet 5.5 (recommandé, ≈ 2–5 centimes par fiche)"], ["claude-opus-5-5", "Claude Opus 5.5 (plus poussé, ≈ 2× plus cher)"], ["claude-haiku-5-5", "Claude Haiku 5.5 (rapide, économique)"]];
  const MATS = ["Bois massif (commerce)", "Bois de palette", "Bois + métal", "Métal", "Résine époxy", "Tournage sur bois", "Au choix"];
  const SYSTEM_BOIS = `Tu es un artisan polyvalent (menuisier, métallier, tourneur sur bois, coutelier, résine) qui conseille un bricoleur averti en France. Unités : mm, litres, kg. Réponds uniquement par un objet JSON valide, sans texte autour.
Atelier et ressources de l'utilisateur :
- Matériaux grand public (Leroy Merlin, Castorama, Brico Dépôt, Würth) : planches rabotées 18/22/27 × 95/145 en 2,4 m, tasseaux 27×40 et 45×45, carrelets 70×70, chevrons 63×75, contreplaqué 18 mm et OSB 2500×1220, tubes acier carrés 20/30/40 mm en 1 ou 2 m, cornières, fers plats, tiges filetées, résine époxy de coulée (faible ou forte épaisseur).
- Bois de palette : palette EUR 1200×800×144 = planches 1200×145×22 et 1200×100×22, traverses 800×145×22, dés 145×100×78 ; longueur utile d'une planche ≈ 1 180 mm.
- Tour à bois T-Mech 400 W : 1 000 mm entre pointes, Ø350, vitesses 810/1180/1700/2480 tr/min, nez M18.
- Outillage électroportatif courant (scie circulaire, scie sabre, scie sauteuse, visseuse, ponceuses, défonceuse, disqueuse) ; poste à souder possible.
Règles :
- Un objet est « réalisable » s'il peut être fabriqué à la main par un particulier avec ces moyens. Les objets électroniques, mécaniques de précision, moteurs, composants industriels (ex. disque dur, smartphone, roulement) ne le sont pas : réalisable=false, explique pourquoi en une phrase et propose une alternative créative réalisable (objet déco, version simplifiée, réutilisation).
- Toujours privilégier les matériaux et outils trouvables en magasin de bricolage grand public. Donner les quantités à acheter.
- Inclure les consignes de sécurité propres au procédé (coupe, soudure, forge et trempe, résine, tournage).`;

  // IA : interrupteur général (bouton « IA » de l'en-tête). Coupée : l'appli reste une base de données hors ligne, aucune proposition d'IA.
  function iaOn() { const v = store.get("ac_ia", null); return v == null ? ["claude", "cle"].includes(store.get("ac_mode", "")) : !!v; }
  function rawKey() { return store.get(FOURN[fournIA()].cle, ""); }
  function key() { return iaOn() ? rawKey() : ""; }
  function mode() { if (!iaOn()) return "aucun"; const m = store.get("ac_mode", ""); return m === "claude" || m === "cle" ? m : ""; }
  const MODES = [["aucun", "Non, pas d'IA (assistant intégré hors ligne)", "Assistant gratuit intégré, hors ligne : il trouve le modèle du catalogue le plus proche et le règle à tes cotes."], ["claude", "J'ai un compte d'assistant IA (Claude, ChatGPT, Gemini, Le Chat…)", "La photo et la demande s'ouvrent dans l'appli ou le site de ton assistant ; tu recolles sa réponse. Rien de plus à payer que ton abonnement (ou gratuit)."], ["cle", "J'ai une clé API (Claude, ChatGPT, Gemini ou Mistral)", "Fiche complète directement dans l'appli, payée à l'usage sur ton compte développeur."]];
  // assistants pour le mode copier-coller (n'importe quel assistant convient : la demande est aussi copiée)
  const AIDES_IA = [["claude", "Claude", "https://claude.ai/new"], ["chatgpt", "ChatGPT", "https://chatgpt.com/"], ["gemini", "Gemini", "https://gemini.google.com/app"], ["lechat", "Le Chat (Mistral)", "https://chat.mistral.ai/chat"], ["copilot", "Copilot", "https://copilot.microsoft.com/"]];
  const assist = () => AIDES_IA.find((a) => a[0] === store.get("ac_assist", "claude")) || AIDES_IA[0];
  // fournisseurs de clé API : la clé reste sur l'appareil (jamais synchronisée ni exportée)
  const FOURN = {
    anthropic: { nom: "Claude (Anthropic)", cle: "ac_key", ph: "sk-ant-…", obtenir: "https://console.anthropic.com/settings/keys", conso: "https://console.anthropic.com/usage", mods: MODELES },
    openai: { nom: "ChatGPT (OpenAI)", cle: "ac_key_openai", ph: "sk-…", obtenir: "https://platform.openai.com/api-keys", conso: "https://platform.openai.com/usage", mods: [["chat-latest", "Dernier modèle de ChatGPT (chat-latest)"]] },
    gemini: { nom: "Gemini (Google)", cle: "ac_key_gemini", ph: "AIza…", obtenir: "https://aistudio.google.com/apikey", conso: "https://aistudio.google.com/usage", mods: [["gemini-flash-latest", "Gemini Flash, dernier (part gratuite)"], ["gemini-pro-latest", "Gemini Pro, dernier"]] },
    mistral: { nom: "Mistral (Le Chat)", cle: "ac_key_mistral", ph: "…", obtenir: "https://console.mistral.ai/api-keys", conso: "https://console.mistral.ai/usage", mods: [["mistral-medium-latest", "Mistral Medium, dernier (lit les photos)"], ["mistral-large-latest", "Mistral Large, dernier"], ["mistral-small-latest", "Mistral Small, dernier (économique)"]] },
  };
  const fournIA = () => FOURN[store.get("ac_fourn", "anthropic")] ? store.get("ac_fourn", "anthropic") : "anthropic";
  function promptClaude(c) {
    const a = window.MACHINES && MACHINES.load(), mach = a ? `\nMes machines : ${a.have.map((i) => MACHINES.M[i] ? MACHINES.M[i].nom : i).join(", ")}${a.have.includes("tour") ? ` (tour à bois : hauteur de pointe ${a.tour.hp} mm, entre-pointes ${a.tour.ep} mm)` : ""}. Adapte la méthode à ces outils.` : "";
    return mach.length ? promptClaude0(c).replace("\n\nFais-moi", mach + "\n\nFais-moi") : promptClaude0(c);
  }
  const videoTxt = (c) => c.video ? `\nVidéo YouTube d'origine : « ${c.video.titre || "sans titre"} »${c.video.auteur ? " (chaîne " + c.video.auteur + ")" : ""}, ${c.video.url}. Inspire-toi de l'objet fabriqué dans cette vidéo (regarde-la si tu peux), mais donne tes propres cotes, en matériaux du commerce.` : "";
  function promptClaude0(c) {
    return `Je suis bricoleur et je veux fabriquer ${c.desc ? "« " + c.desc + " »" : "l'objet de la photo"}.${videoTxt(c)}\nMatériaux souhaités : ${c.mats.join(", ") || "au choix"}.\nCotes et infos : ${c.infos || "à proposer"}.\n\nFais-moi une fiche de fabrication complète en français, avec des matériaux et outils grand public (Leroy Merlin, Castorama, Brico Dépôt) :\n1. Est-ce réalisable à la main ? Sinon, propose une alternative.\n2. Dimensions hors tout et plan coté (vues de face et de côté).\n3. Liste de débit (pièce, quantité, longueur × largeur × épaisseur, matériau).\n4. Plan de découpe dans les planches/panneaux du commerce et liste de courses avec quantités et prix estimés.\n5. Outils nécessaires.\n6. Étapes de fabrication et d'assemblage détaillées, ponçage, finition.\n7. Consignes de sécurité.`;
  }
  // demandes préparées pour un compte d'assistant (copier-coller) : simple compteur local, l'appli ne voit pas le compte
  function compteCollage(txt, photo) {
    const c = store.get("ac_ia_conso", {}), x = c._collage || { n: 0, photos: 0, car: 0, depuis: Date.now(), par: {}, t: [] }, a = assist()[0], now = Date.now();
    x.n++; if (photo) x.photos++; x.car += String(txt || "").length; x.par[a] = (x.par[a] || 0) + 1; x.t = (x.t || []).filter((t) => now - t < 24 * 3600e3).concat(now).slice(-200);
    c._collage = x; store.set("ac_ia_conso", c);
  }
  async function envoyerClaude(c, msg) {
    const txt = c.texte || promptClaude(c), Cap = window.Capacitor, FS = Cap && Cap.Plugins && Cap.Plugins.Filesystem, SH = Cap && Cap.Plugins && Cap.Plugins.Share;
    try { await navigator.clipboard.writeText(txt); } catch (e) {}
    compteCollage(txt, !!c.blob);
    try {
      if (FS && SH && Cap.isNativePlatform && Cap.isNativePlatform()) {
        const opt = { title: "Atelier Créateur", text: txt, dialogTitle: "Choisis ton appli d'IA (" + assist()[1] + " ou une autre)" };
        if (c.blob) { await FS.writeFile({ path: "photo_projet.jpg", data: await blobToB64(c.blob), directory: "CACHE" }); const { uri } = await FS.getUri({ path: "photo_projet.jpg", directory: "CACHE" }); opt.files = [uri]; }
        await SH.share(opt);
        if (msg) msg.textContent = "Dans le menu de partage, choisis ton appli d'IA (" + assist()[1] + "…). Le texte est aussi copié : colle-le si besoin.";
        return;
      }
      if (navigator.share) { const d = { text: txt }; if (c.blob && navigator.canShare && navigator.canShare({ files: [new File([c.blob], "photo.jpg", { type: "image/jpeg" })] })) d.files = [new File([c.blob], "photo.jpg", { type: "image/jpeg" })]; await navigator.share(d); return; }
      window.open(assist()[2], "_blank");
      if (msg) msg.textContent = "La demande est copiée : colle-la dans " + assist()[1] + " et ajoute ta photo.";
    } catch (e) { if (msg) msg.textContent = "Partage annulé. La demande est copiée dans le presse-papiers."; }
  }
  function model() { const f = fournIA(); return f === "anthropic" ? store.get("ac_model", MODELES[0][0]) : store.get("ac_model_" + f, FOURN[f].mods[0][0]); }
  function setModel(m) { const f = fournIA(); store.set(f === "anthropic" ? "ac_model" : "ac_model_" + f, m); }
  // jetons consommés depuis cet appareil (le montant exact est sur le tableau de bord du compte)
  function compteJetons(f, e, so) { const c = store.get("ac_ia_conso", {}); const x = c[f] || { n: 0, e: 0, s: 0, depuis: Date.now() }; x.n++; x.e += Number(e) || 0; x.s += Number(so) || 0; c[f] = x; store.set("ac_ia_conso", c); }
  async function blobToB64(b) { return await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1]); fr.readAsDataURL(b); }); }
  // appel de l'IA choisie (clé API) : renvoie l'objet JSON de la réponse
  async function claudeVideo(texte, blob, mt, video) {
    if (!video || fournIA() !== "gemini") return claude(texte, blob, mt);
    try { return await claude(texte, blob, mt, video.url); } catch (e) { return claude(texte + "\n(La vidéo n'a pas pu être lue : pars du titre et de l'image.)", blob, mt); }
  }
  async function claude(userText, blob, maxTokens, videoUrl, systeme) {
    const SYSTEM = systeme || SYSTEM_BOIS;
    const f = fournIA(), K = rawKey(), mt = maxTokens || 8000, img = blob ? await blobToB64(blob) : null;
    if (!K) throw new Error("Ajoute ta clé API " + FOURN[f].nom + " dans Réglages.");
    const err = async (res, j) => new Error((j && j.error && (j.error.message || j.error)) || (j && j.message) || ("Erreur " + res.status));
    let t = "";
    if (f === "anthropic") {
      const content = []; if (img) content.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: img } }); content.push({ type: "text", text: userText });
      const res = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "content-type": "application/json", "x-api-key": K, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" }, body: JSON.stringify({ model: model(), max_tokens: mt, system: SYSTEM, messages: [{ role: "user", content }] }) });
      const j = await res.json().catch(() => ({})); if (!res.ok) throw await err(res, j);
      t = (j.content || []).filter((c) => c.type === "text").map((c) => c.text).join(""); compteJetons(f, j.usage && j.usage.input_tokens, j.usage && j.usage.output_tokens);
    } else if (f === "gemini") {
      const parts = [{ text: userText }]; if (img) parts.push({ inline_data: { mime_type: "image/jpeg", data: img } });
      if (videoUrl) parts.unshift({ file_data: { file_uri: videoUrl } });   // vidéo YouTube publique : Gemini la regarde (avant le texte, conseillé)
      const gc = { maxOutputTokens: mt, responseMimeType: "application/json" }; if (videoUrl) gc.mediaResolution = "MEDIA_RESOLUTION_LOW";   // vidéo en basse définition : 3 fois moins de jetons
      const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model()) + ":generateContent?key=" + encodeURIComponent(K), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents: [{ role: "user", parts }], generationConfig: gc }) });
      const j = await res.json().catch(() => ({})); if (!res.ok) throw await err(res, j);
      t = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map((p) => p.text || "").join(""); const u = j.usageMetadata || {}; compteJetons(f, u.promptTokenCount, u.candidatesTokenCount);
    } else {   // OpenAI et Mistral : même format « chat completions »
      const url = f === "openai" ? "https://api.openai.com/v1/chat/completions" : "https://api.mistral.ai/v1/chat/completions";
      const content = [{ type: "text", text: userText }]; if (img) content.push({ type: "image_url", image_url: f === "openai" ? { url: "data:image/jpeg;base64," + img } : "data:image/jpeg;base64," + img });
      const corps = { model: model(), messages: [{ role: "system", content: SYSTEM }, { role: "user", content }], response_format: { type: "json_object" } };
      corps[f === "openai" ? "max_completion_tokens" : "max_tokens"] = mt;
      let res; try { res = await fetch(url, { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + K }, body: JSON.stringify(corps) }); } catch (e) { throw new Error("Connexion refusée par " + FOURN[f].nom + " depuis l'appli (réseau ou blocage du navigateur) : essaie un autre fournisseur ou le mode copier-coller."); }
      const j = await res.json().catch(() => ({})); if (!res.ok) throw await err(res, j);
      t = ((((j.choices || [])[0] || {}).message || {}).content) || ""; if (Array.isArray(t)) t = t.map((x) => x.text || "").join(""); const u = j.usage || {}; compteJetons(f, u.prompt_tokens, u.completion_tokens);
    }
    const a = t.indexOf("{"), b = t.lastIndexOf("}");
    if (a < 0 || b < a) throw new Error("Réponse de l'IA illisible : réessaie.");
    return JSON.parse(t.slice(a, b + 1));
  }
  // liste des modèles disponibles sur le compte (pour choisir sans connaître les noms)
  async function listeModeles() {
    const f = fournIA(), K = rawKey(); if (!K) throw new Error("Colle d'abord ta clé.");
    let r, j;
    if (f === "anthropic") { r = await fetch("https://api.anthropic.com/v1/models?limit=50", { headers: { "x-api-key": K, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" } }); j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || "Erreur " + r.status); return (j.data || []).map((m) => [m.id, m.display_name || m.id]); }
    if (f === "gemini") { r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&key=" + encodeURIComponent(K)); j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || "Erreur " + r.status); return (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent")).map((m) => [m.name.replace(/^models\//, ""), m.displayName || m.name]); }
    r = await fetch(f === "openai" ? "https://api.openai.com/v1/models" : "https://api.mistral.ai/v1/models", { headers: { authorization: "Bearer " + K } }); j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || j.message || "Erreur " + r.status);
    return (j.data || []).map((m) => m.id).filter((id) => !/embed|whisper|tts|dall|image|audio|moderation|realtime|transcribe|ocr|search/i.test(id)).sort().map((id) => [id, id]);
  }
  async function toJpeg(file, max) {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
    const k = Math.min(1, (max || 1280) / Math.max(img.width, img.height));
    const c = document.createElement("canvas"); c.width = R(img.width * k); c.height = R(img.height * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((res) => c.toBlob(res, "image/jpeg", 0.85));
  }
  async function thumb(blob) {
    if (!blob) return "";
    const b = await toJpeg(blob, 160);
    return await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); });
  }
  function cleanSVG(str) {
    try {
      const svg = new DOMParser().parseFromString(str, "image/svg+xml").documentElement;
      if (svg.nodeName.toLowerCase() !== "svg") return "";
      svg.querySelectorAll("script,foreignObject,iframe,image,use,a").forEach((n) => n.remove());
      [svg, ...svg.querySelectorAll("*")].forEach((n) => [...n.attributes].forEach((a) => { if (/^on/i.test(a.name) || /href/i.test(a.name)) n.removeAttribute(a.name); }));
      svg.removeAttribute("width"); svg.removeAttribute("height");
      return new XMLSerializer().serializeToString(svg);
    } catch (e) { return ""; }
  }

  // ---------- « Partir d'une vidéo YouTube » (Créer) ----------
  const ytId = (u) => { const m = /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(String(u || "")); return m ? m[1] : null; };
  // mots anglais courants des titres de vidéos de bricolage → mots du catalogue (pour l'assistant gratuit)
  const YT_FR = [[/\bcoffee table\b/i, "table basse"], [/\bside table\b/i, "table de chevet"], [/\bcutting board\b/i, "planche à découper"], [/\bwork ?bench\b/i, "établi"], [/\bbook ?(shelf|case)\b/i, "bibliothèque étagère"], [/\bbird ?house\b/i, "nichoir"], [/\bchicken coop\b/i, "poulailler"], [/\bdog house\b/i, "niche chien"], [/\bgreen ?house\b/i, "serre"], [/\braised bed\b/i, "potager surélevé carré"], [/\bplanter\b/i, "jardinière bac"], [/\bbench\b/i, "banc"], [/\bstool\b/i, "tabouret"], [/\bchair\b/i, "chaise"], [/\btable\b/i, "table"], [/\bshelf|shelves\b/i, "étagère"], [/\bdesk\b/i, "bureau"], [/\bbed\b/i, "lit"], [/\bcabinet|dresser|sideboard\b/i, "meuble commode buffet"], [/\bbox\b/i, "boîte caisse"], [/\bpallets?\b/i, "palette"], [/\blamp\b/i, "lampe"], [/\bknife\b/i, "couteau"], [/\bbowl\b/i, "bol"], [/\bpen\b/i, "stylo"], [/\bresin|epoxy\b/i, "résine"], [/\bwood(en)?\b/i, "bois"], [/\bmetal|steel|welding\b/i, "métal acier"], [/\bshed\b/i, "abri cabane"], [/\bswing\b/i, "balançoire"], [/\bmirror\b/i, "miroir"], [/\bframe\b/i, "cadre"], [/\bstorage\b/i, "rangement"], [/\bkitchen\b/i, "cuisine"], [/\bgarden|outdoor\b/i, "jardin extérieur"], [/\bwall\b/i, "mural"], [/\btv stand|tv unit\b/i, "meuble télé"], [/\bnightstand\b/i, "table de chevet"], [/\bwine rack\b/i, "range bouteilles"], [/\bcompost\b/i, "composteur"], [/\bbeehive\b/i, "ruche"], [/\bfirewood\b/i, "bûcher bois de chauffage"], [/\bladder\b/i, "échelle"], [/\bstairs?\b/i, "escalier"], [/\bweather station\b/i, "station météo"]];
  const ytMots = (t) => YT_FR.filter(([re]) => re.test(t)).map((x) => x[1]).filter((x, i, a) => a.indexOf(x) === i).join(" ");
  async function ytInfos(url) {
    const essais = ["https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(url), "https://noembed.com/embed?url=" + encodeURIComponent(url)];
    for (const u of essais) { try { const r = await fetch(u); if (!r.ok) continue; const j = await r.json(); if (j && j.title) return { titre: String(j.title).slice(0, 200), auteur: String(j.author_name || "").slice(0, 100) }; } catch (e) { /* suivant */ } }
    return null;
  }
  async function partirVideo(url) {
    const c = S.cr, id = ytId(url); if (!id) { c.err = "Lien YouTube non reconnu : copie l'adresse de la vidéo (bouton « Partager » › « Copier le lien »)."; renderCreer(); return; }
    c.err = ""; c.busy = "Lecture de la vidéo…"; c.video = { id, url: "https://www.youtube.com/watch?v=" + id, titre: "", auteur: "", img: "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg" }; renderCreer();
    const inf = await ytInfos(c.video.url);
    if (inf) { c.video.titre = inf.titre; c.video.auteur = inf.auteur; if (!String(c.desc || "").trim() || c.descVideo) { c.desc = inf.titre; c.descVideo = true; } c.descPlus = ytMots(inf.titre); }
    // miniature de la vidéo comme photo (pour l'IA et la règle virtuelle), si le réseau la laisse lire
    if (!c.blob) { try { const r = await fetch(c.video.img); if (r.ok) { c.blob = await toJpeg(await r.blob()); c.url = URL.createObjectURL(c.blob); c.photoVideo = true; } } catch (e) { /* pas de miniature : le titre suffit */ } }
    c.busy = ""; c.analyse = null; c.result = null;
    if (!inf) c.err = "Titre de la vidéo illisible (pas de réseau ?) : décris l'objet ci-dessous à la place.";
    renderCreer();
  }
  function videoHTML(c) {
    const v = c.video;
    if (!v) return `<details class="panel noprint" id="ytBox" style="background:#fff5f5"><summary><b>▶ Partir d'une vidéo YouTube</b> <span class="muted">(une idée vue sur YouTube ? colle son lien)</span></summary><p class="muted" style="margin:6px 0">Dans l'appli YouTube : « Partager » › « Copier le lien », puis colle-le ici. L'appli lit le titre de la vidéo et cherche le modèle le plus proche dans le catalogue (cotes, liste de courses, prix calculés). Avec une IA, elle prépare une fiche sur mesure d'après la vidéo.</p><div style="display:flex;gap:6px;flex-wrap:wrap"><input id="ytUrl" type="url" inputmode="url" placeholder="https://youtu.be/…" style="flex:1;min-width:200px;padding:8px"><button class="btn" id="ytGo">Lire la vidéo</button></div></details>`;
    const g = fournIA() === "gemini" && mode() === "cle";
    return `<div class="panel noprint" id="ytBox" style="background:#fff5f5;display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap"><img src="${esc(v.img)}" alt="" style="width:160px;max-width:40%;border-radius:6px" referrerpolicy="no-referrer"><div style="flex:1;min-width:160px"><b>${esc(v.titre || "Vidéo YouTube")}</b>${v.auteur ? `<br><span class="muted">${esc(v.auteur)}</span>` : ""}<p class="muted" style="font-size:13px;margin:6px 0">${mode() === "aucun" ? "L'assistant gratuit cherche ci-dessous le modèle le plus proche du titre ; corrige la description si besoin (mots en français : « banc », « étagère murale »…)." : g ? "Gemini regarde la vidéo elle-même pour préparer la fiche (une vidéo longue consomme plus : quelques centimes)." : mode() === "cle" ? "L'IA part du titre et de l'image de la vidéo (seul Gemini sait regarder une vidéo YouTube entière : Réglages › IA)." : "Le lien de la vidéo est ajouté à la demande envoyée à ton appli d'IA (Gemini sait regarder une vidéo YouTube)."}</p><div class="btns" style="margin:0"><a class="btn sec" href="${esc(v.url)}" target="_blank" rel="noopener">▶ Revoir la vidéo</a><button class="btn sec" id="ytRm">Retirer la vidéo</button></div></div></div>`;
  }
  function renderCreer() {
    const c = S.cr;
    let h = `<h2>Créer à partir d'une photo ou d'une idée</h2><p class="lead">Photo d'un meuble, d'un objet, d'un couteau…, vidéo YouTube ou simple description. Choisis les matériaux, donne tes cotes : tu reçois le plan, les pièces, la liste de courses et la fabrication de A à Z.</p>`;
    if (!mode()) {
      h += `<div class="panel"><h3 style="margin-top:0">IA allumée : comment veux-tu l'utiliser ?</h3><p class="muted">Modifiable ensuite dans Réglages. Pour rester sans IA, éteins le bouton « IA » en haut.</p>${MODES.filter((m) => m[0] !== "aucun").map((m) => `<button class="btn sec" style="display:block;width:100%;text-align:left;margin:6px 0" data-mode="${m[0]}"><b>${esc(m[1])}</b><br><span class="muted">${esc(m[2])}</span></button>`).join("")}</div>`;
      $app.innerHTML = h; document.querySelectorAll("[data-mode]").forEach((b) => b.onclick = () => { store.set("ac_mode", b.dataset.mode); renderCreer(); }); return;
    }
    if (mode() === "cle" && !key()) h += `<div class="warn">Ajoute ta clé API dans <b>Réglages</b> (ou change de mode).</div>`;
    if (mode() === "aucun") h += `<div class="note"><b>Assistant gratuit intégré :</b> décris l'objet avec tes cotes et tes matériaux (ex. « table 120x60x75 en chêne pieds métal »), il trouve le modèle le plus proche dans le catalogue (plus de 370 modèles, le tournage et 11 calculateurs) et le règle à tes dimensions, sans internet ni compte. Pour une fiche 100 % sur mesure (photo, objet absent du catalogue) : allume le bouton « IA » en haut de l'écran.</div>`;
    h += videoHTML(c) + `<div class="panel"><div class="photo">${c.url ? `<img src="${c.url}" alt="">` : `<p class="muted">Pas de photo (facultatif)</p>`}<div class="btns" style="justify-content:center"><button class="btn sec" id="cam">Prendre une photo</button><button class="btn sec" id="gal">Galerie</button>${c.url ? `<button class="btn sec" id="rm">Retirer</button>` : ""}</div></div>
      <input type="file" id="fcam" accept="image/*" capture="environment" hidden><input type="file" id="fgal" accept="image/*" hidden>
      <h4>Décris l'objet ou ce que tu veux</h4>${micBtn("desc")}<textarea id="desc" rows="2" placeholder="Ex. : un banc comme sur la photo ; un couteau de cuisine ; une lampe en bois et résine">${esc(c.desc)}</textarea>
      <div id="local"></div>
      <h4>Matériaux souhaités</h4><div class="chips" style="flex-wrap:wrap">${MATS.map((m) => `<button class="chip ${c.mats.includes(m) ? "on" : ""}" data-m="${esc(m)}">${esc(m)}</button>`).join("")}</div>
      ${c.url ? `<div class="btns noprint"><button class="btn sec" id="mesPh">Mesurer sur la photo (règle virtuelle)</button></div>` : ""}${c.url && mode() !== "cle" ? `<div class="note noprint"><b>Croquis ou plan coté en photo ?</b> ${"TextDetector" in window ? `<button class="btn sec" id="ocr" style="padding:2px 10px">Lire les nombres de la photo</button> (reconnaissance intégrée au téléphone, hors ligne) ou recopie-les ci-dessous.` : "Recopie les cotes lues sur ta photo ci-dessous (ex. « 120 x 45 x 75 cm, 3 tiroirs ») : l'assistant gratuit règle le modèle avec. La lecture automatique d'une photo demande une IA (compte ou clé)."}</div>` : ""}<h4>Cotes et infos connues (facultatif)</h4><textarea id="infos" rows="3" placeholder="Ex. : assise 1600 × 350, hauteur 450, pieds en tube 40×40, pour l'extérieur">${esc(c.infos)}</textarea>
      <div class="btns">${mode() === "cle" ? `<button class="btn" id="go1" ${(!c.blob && !c.desc) || c.busy || !key() ? "disabled" : ""}>1. Analyser</button>` : mode() === "claude" ? `<button class="btn" id="goC" ${!c.blob && !c.desc ? "disabled" : ""}>Envoyer à l'IA</button>` : ""}</div><div id="cmsg" class="muted"></div>`;
    if (c.analyse) {
      const a = c.analyse;
      h += `<h3>${esc(a.objet || "Objet")}</h3><p class="muted">${esc(a.description || "")}</p>`;
      if (a.realisable === false) h += `<div class="warn"><b>Pas réalisable à la main :</b> ${esc(a.raison || "")}<br><b>Alternative proposée :</b> ${esc(a.alternative || "")}</div>`;
      if (a.remarque) h += `<div class="note">${esc(a.remarque)}</div>`;
      { const mi = a.modele_existant ? CAT.findIndex((x) => x.id === a.modele_existant) : -1; if (mi >= 0) h += `<div class="note noprint"><b>Un modèle de l'appli convient :</b> ${esc(CAT[mi].g.titre)}. ${esc(a.modele_raison || "")}<div class="btns"><button class="btn" data-li="${mi}">Ouvrir ce modèle (plans calculés, gratuit)</button></div><span class="muted">Ou continue ci-dessous pour une fiche sur mesure.</span></div>`; }
      (a.questions || []).forEach((q) => { h += `<div class="q"><label>${esc(q.label)}${q.unite ? ` (${esc(q.unite)})` : ""}</label><input data-q="${esc(q.id)}" value="${esc(q.reponse != null ? q.reponse : q.defaut != null ? q.defaut : "")}"></div>`; });
      h += `<div class="btns"><button class="btn" id="go2" ${c.busy ? "disabled" : ""}>2. Générer ${a.realisable === false ? "l'alternative" : "le plan et la fabrication"}</button></div>`;
    }
    if (c.busy) h += `<p><span class="spin"></span>${esc(c.busy)}</p>`;
    if (c.err) h += `<p class="err">${esc(c.err)}</p>`;
    h += `</div>`;
    if (c.result) h += `<div class="panel" id="fiche">${resultHTML(c.result)}</div><div class="btns"><button class="btn" id="save">Enregistrer dans mes projets</button><button class="btn sec" id="pdf">PDF</button><button class="btn sec" id="exp">Exporter HTML</button></div><div id="msg" class="muted"></div>`;
    $app.innerHTML = h;
    if ($("#pdf") && c.result) $("#pdf").onclick = () => PDFX.exportPDF(c.result.titre || "Projet", $("#fiche"), $("#msg"));
    const pick = async (inp) => { const f = inp.files[0]; if (!f) return; c.blob = await toJpeg(f); if (c.url) URL.revokeObjectURL(c.url); c.url = URL.createObjectURL(c.blob); c.analyse = null; c.result = null; renderCreer(); };
    $("#cam").onclick = () => $("#fcam").click(); $("#gal").onclick = () => $("#fgal").click();
    $("#fcam").onchange = () => pick($("#fcam")); $("#fgal").onchange = () => pick($("#fgal"));
    if ($("#rm")) $("#rm").onclick = () => { c.blob = null; c.url = null; c.analyse = null; c.photoVideo = false; renderCreer(); };
    if ($("#ytGo")) { const go = () => { const u = $("#ytUrl").value.trim(); if (u) partirVideo(u); }; $("#ytGo").onclick = go; $("#ytUrl").onkeydown = (ev) => { if (ev.key === "Enter") go(); }; }
    if ($("#ytRm")) $("#ytRm").onclick = () => { if (c.photoVideo) { c.blob = null; c.url = null; c.photoVideo = false; } if (c.descVideo) { c.desc = ""; c.descVideo = false; } c.video = null; c.descPlus = ""; c.analyse = null; c.result = null; renderCreer(); };
    $("#desc").oninput = (e) => { c.desc = e.target.value; c.descVideo = false; if ($("#go1")) $("#go1").disabled = (!c.blob && !c.desc) || !!c.busy || !key(); if ($("#goC")) $("#goC").disabled = !c.blob && !c.desc; localMatches(); };
    if ($("#goC")) $("#goC").onclick = () => envoyerClaude(c, $("#cmsg"));
    localMatches(); bindLiens(); bindMic();
    $("#infos").oninput = (e) => { c.infos = e.target.value; localMatches(); };
    if ($("#mesPh")) $("#mesPh").onclick = () => mesurerPhoto(c.url, (txt) => { c.infos = ((c.infos || "") + " " + txt).trim(); $("#infos").value = c.infos; localMatches(); });
    if ($("#ocr")) $("#ocr").onclick = async () => { try { const img = new Image(); img.src = c.url; await img.decode(); const td = new window.TextDetector(), res = await td.detect(img), nums = res.map((x) => x.rawValue).join(" ").match(/\d+(?:[.,]\d+)?/g) || []; if (!nums.length) { $("#cmsg").textContent = "Aucun nombre lu : recopie les cotes à la main."; return; } c.infos = ((c.infos || "") + " " + nums.slice(0, 3).join(" x ") + (nums.length > 3 ? " (autres : " + nums.slice(3, 8).join(", ") + ")" : "")).trim(); $("#infos").value = c.infos; localMatches(); $("#cmsg").textContent = "Nombres lus : " + nums.slice(0, 8).join(", ") + ". Vérifie et corrige si besoin."; } catch (e) { $("#cmsg").textContent = "Lecture impossible sur cet appareil : recopie les cotes."; } };
    document.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => { const m = b.dataset.m; c.mats = c.mats.includes(m) ? c.mats.filter((x) => x !== m) : c.mats.concat(m); b.classList.toggle("on"); });
    if ($("#go1")) $("#go1").onclick = analyser;
    if ($("#go2")) $("#go2").onclick = generer;
    document.querySelectorAll("[data-q]").forEach((i) => i.oninput = () => { const q = c.analyse.questions.find((x) => x.id === i.dataset.q); if (q) q.reponse = i.value; });
    if ($("#save")) $("#save").onclick = async () => saveProjet({ type: "ia", titre: c.result.titre, result: c.result, thumb: await thumb(c.blob) }, $("#msg"));
    if ($("#exp")) $("#exp").onclick = () => exporter(c.result.titre || "Projet", resultHTML(c.result), $("#msg"));
  }
  // règle virtuelle : une cote connue sur la photo sert d'étalon pour mesurer le reste (photo prise bien de face)
  function mesurerPhoto(url, done) {
    const ov = document.createElement("div"); ov.style.cssText = "position:fixed;inset:0;background:#111;z-index:9999;display:flex;flex-direction:column;touch-action:none";
    ov.innerHTML = `<div style="padding:8px;background:#5a3a1a;color:#fff;display:flex;gap:8px;align-items:center"><b style="flex:1" id="mpT">1. Touche les 2 extrémités d'une cote connue</b><button class="btn sec" id="mpX" style="background:#fff">Fermer</button></div><canvas style="flex:1;width:100%;min-height:0"></canvas><div style="padding:8px;background:#fff;font-size:14px"><div id="mpR" class="muted">Ex. : la largeur d'une porte (83 cm), une feuille A4 (29,7 cm), un carreau de carrelage, posés dans le même plan que le meuble.</div><div class="btns" id="mpB"></div></div>`;
    document.body.appendChild(ov); const cv = ov.querySelector("canvas"), ctx = cv.getContext("2d"), img = new Image(); img.src = url;
    const pts = [], mes = []; let ref = null, k = 1, ox = 0, oy = 0; const NOMS = ["largeur", "hauteur", "profondeur"];
    const draw = () => { const W = cv.clientWidth, H = cv.clientHeight, dpr = window.devicePixelRatio || 1; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); k = Math.min(W / img.width, H / img.height); ox = (W - img.width * k) / 2; oy = (H - img.height * k) / 2; ctx.drawImage(img, ox, oy, img.width * k, img.height * k);
      const seg = (a, b, col, lab) => { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox + a[0] * k, oy + a[1] * k); ctx.lineTo(ox + b[0] * k, oy + b[1] * k); ctx.stroke(); [a, b].forEach((q) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(ox + q[0] * k, oy + q[1] * k, 5, 0, 7); ctx.fill(); }); if (lab) { ctx.font = "bold 15px sans-serif"; ctx.fillStyle = "#fff"; ctx.strokeStyle = "#000"; ctx.lineWidth = 3; const x = ox + (a[0] + b[0]) / 2 * k, y = oy + (a[1] + b[1]) / 2 * k - 8; ctx.strokeText(lab, x, y); ctx.fillText(lab, x, y); } };
      if (ref) seg(ref.a, ref.b, "#2e7d32", ref.cm + " cm (étalon)"); mes.forEach((m, i) => seg(m.a, m.b, "#f2a33a", NOMS[i] + " " + m.cm + " cm")); if (pts.length === 1) seg(pts[0], pts[0], "#e33", ""); };
    const etat = () => { $("#mpT").textContent = !ref ? (pts.length ? "Touche la 2e extrémité de la cote connue" : "1. Touche les 2 extrémités d'une cote connue") : mes.length < 3 ? `${mes.length + 2}. Touche les 2 extrémités : ${NOMS[mes.length]}` : "Mesures terminées";
      $("#mpB").innerHTML = mes.length ? `<button class="btn" id="mpOK">Utiliser ces cotes</button><button class="btn sec" id="mpU">Annuler la dernière</button>` : ""; if ($("#mpOK")) { $("#mpOK").onclick = () => { done(mes.map((m, i) => `${NOMS[i]} ${m.cm} cm`).join(", ")); ovClose(ov); }; $("#mpU").onclick = () => { mes.pop(); etat(); draw(); }; } };
    cv.addEventListener("pointerup", (e) => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left - ox) / k, y = (e.clientY - r.top - oy) / k; if (x < 0 || y < 0 || x > img.width || y > img.height || mes.length >= 3) return; pts.push([x, y]);
      if (pts.length === 2) { const d = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]); if (!ref) { const a = pts[0], b = pts[1]; pts.length = 0; draw(); seg0(a, b); $("#mpB").innerHTML = `<label>Longueur réelle de ce trait (cm) <input id="mpV" type="number" inputmode="decimal" style="width:90px;padding:6px"></label> <button class="btn" id="mpVok">OK</button>`; $("#mpV").focus(); $("#mpVok").onclick = () => { const v = Number(String($("#mpV").value).replace(",", ".")); if (!(v > 0)) return; ref = { a, b, cm: v, px: d }; $("#mpR").textContent = "Étalon enregistré. Photo bien de face : les cotes dans le même plan sont justes à quelques % près ; la profondeur (fuyante) est approximative."; etat(); draw(); }; return; } else mes.push({ a: pts[0], b: pts[1], cm: Math.round(d / ref.px * ref.cm) }); pts.length = 0; }
      etat(); draw(); });
    const seg0 = (a, b) => { ctx.strokeStyle = "#2e7d32"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox + a[0] * k, oy + a[1] * k); ctx.lineTo(ox + b[0] * k, oy + b[1] * k); ctx.stroke(); };
    ovOpen(ov, () => ov.remove()); $("#mpX").onclick = () => ovClose(ov); img.onload = () => { draw(); etat(); }; window.addEventListener("resize", draw, { once: true });
  }
  function topMatches(desc, n) {
    if (window.ASSIST) return ASSIST.rank(desc, CAT, n || 8, window.TOUR2).filter((x) => x.c.src !== "fiche");
    const q = N(desc).split(/[^a-z0-9]+/).filter((t) => t.length > 3);
    if (!q.length) return []; return CAT.map((c, i) => ({ i, c, s: q.filter((t) => matchQ(t, c.hay)).length })).filter((x) => x.s > 0 && (x.c.src === "com" || x.c.src === "pal" || x.c.src === "tour2")).sort((a, b) => b.s - a.s).slice(0, n || 8);
  }
  function apercu(c, params) {
    try { const r = c.src === "pal" ? PAL.calc(c.id, params) : c.src === "com" ? COM.calc(c.id, params) : null; return r && r.boxes.length ? PAL.rendu(r.boxes, 140, 100) : ""; } catch (e) { return ""; }
  }
  function localMatches() {
    const el = $("#local"); if (!el) return;
    const plus = S.cr.video && S.cr.descPlus ? " " + S.cr.descPlus : "", txt = (S.cr.desc || "") + plus + " " + (S.cr.infos || "");
    if (!window.ASSIST || !N(S.cr.desc).trim()) { el.innerHTML = ""; return; }
    const a = ASSIST.analyse(txt), sc = ASSIST.rank(S.cr.desc + plus + " " + (S.cr.infos || ""), CAT, 5, window.TOUR2);
    if (!sc.length) { el.innerHTML = `<div class="note">Assistant gratuit : aucun modèle du catalogue ne correspond à ces mots. Essaie un autre nom d'objet (ex. « meuble télé », « banc », « étagère »), ou utilise l'IA pour une fiche sur mesure.</div>`; return; }
    const cp = ASSIST.compris(a), tour = window.TOUR2;
    el._m = sc.map((x) => Object.assign(x, x.c.src === "fiche" || x.c.src === "calc" ? { pr: { params: {}, applied: [], horsLimites: [] } } : { pr: ASSIST.params(x.c, a, tour) }));
    el.innerHTML = `<h4>Assistant gratuit (hors ligne)</h4>${cp.length ? `<p class="muted">J'ai compris : <b>${esc(cp.join(" · "))}</b></p>` : `<p class="muted">Astuce : ajoute tes cotes (ex. « 120x60x75 », « 45 cm de haut »), le bois (chêne, pin, palette…), « métal », « extérieur », « 3 tiroirs »… je règle le modèle pour toi.</p>`}` +
      el._m.map((x, j) => `<div class="match" data-am="${j}">${apercu(x.c, x.pr.params) || "<svg></svg>"}<div><b>${esc(x.c.g.titre)}</b><br><span class="muted">${esc(badges(x.c))}</span>${x.pr.applied.length ? `<br><span class="ok">Réglé : ${esc(x.pr.applied.join(", "))}</span>` : ""}${x.prix != null ? `<br><span class="${a.budget && x.prix > a.budget * 1.2 ? "ko" : "muted"}">Matériaux ≈ ${x.prix} €</span>` : ""}${x.pr.horsLimites.length ? `<br><span class="ko">Hors limites (ajusté) : ${esc(x.pr.horsLimites.join(" ; "))}</span>` : ""}<br><button class="btn sec" style="margin-top:4px">${x.pr.applied.length ? "Ouvrir avec ces réglages" : "Ouvrir"}</button></div></div>`).join("");
    if (!Object.keys(a.dims).length) { el.insertAdjacentHTML("beforeend", `<div class="panel noprint" style="background:#fbf6ee"><b>Précise en 3 clics (facultatif) :</b><div class="sform" style="margin-top:6px"><label>Longueur / largeur (cm)</label><input data-gq="longueur" type="number" inputmode="decimal"><label>Profondeur (cm)</label><input data-gq="profondeur" type="number" inputmode="decimal"><label>Hauteur (cm)</label><input data-gq="hauteur" type="number" inputmode="decimal"><label>Usage</label><select data-gq="usage"><option value="">—</option><option value="interieur">Intérieur</option><option value="exterieur">Extérieur</option></select><label>Matière</label><select data-gq="mat"><option value="">—</option><option value="pin">Pin</option><option value="chene">Chêne</option><option value="palette">Palette</option><option value="douglas">Douglas</option><option value="contreplaque">Contreplaqué</option><option value="metal">Bois + métal</option></select></div><button class="btn sec" id="gqok" style="margin-top:6px">Appliquer</button></div>`);
      $("#gqok").onclick = () => { const v = {}; el.querySelectorAll("[data-gq]").forEach((i) => { v[i.dataset.gq] = i.value; }); const t = [v.longueur && `longueur ${v.longueur} cm`, v.profondeur && `profondeur ${v.profondeur} cm`, v.hauteur && `hauteur ${v.hauteur} cm`, v.usage, v.mat].filter(Boolean).join(", "); if (!t) return; S.cr.infos = ((S.cr.infos || "") + " " + t).trim(); const ti = $("#infos"); if (ti) ti.value = S.cr.infos; localMatches(); }; }
    el.querySelectorAll("[data-am]").forEach((d) => d.onclick = () => { const x = el._m[Number(d.dataset.am)]; S.view = "catalogue"; S.sel = x.c; S.params = Object.assign({}, x.pr.params); render(); window.scrollTo(0, 0); });
  }
  async function analyser() {
    const c = S.cr; c.busy = "Analyse en cours…"; c.err = ""; c.result = null; renderCreer();
    try {
      c.analyse = await claudeVideo(`Demande : « ${c.desc || "voir la photo"} ».${videoTxt(c)} Matériaux souhaités : ${c.mats.join(", ") || "au choix"}. Infos/cotes déjà données : « ${c.infos || "aucune"} ».
${(() => { const tm = topMatches(c.desc, 8); return tm.length ? `Modèles déjà présents dans l'application (paramétriques, gratuits) : ${tm.map((x) => `[${x.c.id}] ${x.c.g.titre}`).join(" ; ")}. Si l'un d'eux correspond (même avec d'autres dimensions), indique son id dans "modele_existant" et explique en 1 phrase ce qu'il faut régler ou ajouter ; sinon laisse "".` : ""; })()}
${(() => { const a = window.MACHINES && MACHINES.load(); return a ? `Machines dont dispose l'utilisateur : ${a.have.map((i) => MACHINES.M[i] ? MACHINES.M[i].nom : i).join(", ")}${a.have.includes("tour") ? ` ; tour à bois : hauteur de pointe ${a.tour.hp} mm, entre-pointes ${a.tour.ep} mm` : ""}. Adapte la méthode à ces machines et signale celles qui manqueraient.` : ""; })()}
Identifie l'objet${c.blob ? " de la photo" : ""} et prépare les questions nécessaires pour le fabriquer. Renvoie :
{"modele_existant":"id ou vide","modele_raison":"","objet":"nom court","categorie":"meuble|objet|outil|coutellerie|tournage|résine|autre","description":"2 phrases : forme, assemblages, matériaux probables","realisable":true,"raison":"si non réalisable","alternative":"si non réalisable : objet créatif réalisable proposé","remarque":"contrainte importante éventuelle (pièce trop grande pour du bois de palette, kit à acheter, soudure nécessaire…)","questions":[{"id":"court","label":"question","unite":"mm ou vide","defaut":"valeur proposée (déduite de la photo ou des infos)"}]}
3 à 8 questions : cotes hors tout et sections manquantes, puis choix qui changent la fabrication (intérieur/extérieur, finition, assemblage soudé ou boulonné, essence, acier de lame…). Ne repose pas une question déjà répondue dans les infos.`, c.blob, 2500, c.video);
    } catch (e) { c.err = e.message || String(e); }
    c.busy = ""; renderCreer();
  }
  async function generer() {
    const c = S.cr, a = c.analyse; c.busy = "Rédaction du plan et du pas-à-pas (30 à 90 s)…"; c.err = ""; renderCreer();
    const rep = (a.questions || []).map((q) => `- ${q.label} : ${q.reponse != null && q.reponse !== "" ? q.reponse : q.defaut}${q.unite ? " " + q.unite : ""}`).join("\n");
    try {
      c.result = await claudeVideo(`Objet : ${a.objet} (${a.categorie}). ${a.description}${videoTxt(c)}
${a.realisable === false ? `L'objet n'est pas réalisable à la main : fabrique plutôt l'alternative « ${a.alternative} ».` : ""}
Demande : « ${c.desc || "voir la photo"} ». Matériaux souhaités : ${c.mats.join(", ") || "au choix"}. Infos : « ${c.infos || "aucune"} ».
Réponses :
${rep}
Produis la fiche de fabrication complète. Renvoie exactement :
{"titre":"","resume":"","niveau":"débutant|intermédiaire|confirmé","temps":"","dimensions_hors_tout":"","variantes_materiaux":[{"option":"ex. tout bois / bois + métal / métal","commentaire":""}],
"debit":[{"piece":"","qte":1,"longueur":0,"largeur":0,"epaisseur":0,"materiau":"ex. planche 27×145, tube 40×40×2, acier XC75 4 mm","source":"commerce|palette|metal|resine|autre"}],
"courses":[{"article":"désignation grand public","quantite":"","ou":"type de magasin / rayon","prix_estime":"€"}],
"outils":[{"outil":"","indispensable":true}],
"etapes":[{"titre":"","detail":"avec cotes, réglages, temps"}],
"poncage":[""],"finition":[""],"securite":[""],
"plan_svg":"<svg viewBox='0 0 640 420' xmlns='http://www.w3.org/2000/svg'>…</svg>"}
plan_svg : vues de face et de côté (ou profil/patron pour un objet plat comme une lame) côte à côte, traits noirs, cotes principales en mm avec lignes de cote, textes 11 px, sans image ni script. Étapes : 8 à 16, concrètes.`, c.blob, 12000, c.video);
      if (c.result && c.video) c.result.video = { url: c.video.url, titre: c.video.titre };
    } catch (e) { c.err = e.message || String(e); }
    c.busy = ""; renderCreer();
  }
  function resultHTML(r) {
    let h = `<h2>${esc(r.titre)}</h2><p class="lead">${esc(r.resume)}</p>${r.video && /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(r.video.url || "") ? `<p class="muted">D'après la vidéo <a href="${esc(r.video.url)}" target="_blank" rel="noopener">« ${esc(r.video.titre || "YouTube")} »</a>.</p>` : ""}<p>`;
    ["niveau", "temps", "dimensions_hors_tout"].forEach((k) => { if (r[k]) h += `<span class="tag">${esc(r[k])}</span>`; });
    h += `</p>`;
    const svg = r.plan_svg ? cleanSVG(r.plan_svg) : "";
    if (svg) h += `<h3>Plan coté</h3><div class="tplan">${svg}</div>`;
    if (Array.isArray(r.variantes_materiaux) && r.variantes_materiaux.length) h += `<h3>Variantes de matériaux</h3><ul>${r.variantes_materiaux.map((v) => `<li><b>${esc(v.option)}</b> — ${esc(v.commentaire)}</li>`).join("")}</ul>`;
    const deb = Array.isArray(r.debit) ? r.debit : [];
    if (deb.length) {
      if (S.fromStock && !res) h += stockSection(r);
    h += `<h3>Liste de débit</h3><div class="tw"><table><tr><th>Pièce</th><th>Qté</th><th>L</th><th>l</th><th>Ép.</th><th>Matériau</th></tr>${deb.map((d) => `<tr><td>${esc(d.piece)}</td><td>${esc(d.qte)}</td><td>${esc(d.longueur)}</td><td>${esc(d.largeur)}</td><td>${esc(d.epaisseur)}</td><td>${esc(d.materiau)}</td></tr>`).join("")}</table></div>`;
      const pal = deb.filter((d) => d.source === "palette" && Number(d.epaisseur) <= 24 && Number(d.largeur) <= 145).map((d) => ({ nom: d.piece, mat: "planche", q: Number(d.qte) || 1, L: R(Number(d.longueur)), l: R(Number(d.largeur)), e: 22 }));
      if (pal.length) { const cp = PAL.plan(pal); h += `<h3>Découpe dans les palettes${cp.palettes ? ` (${cp.palettes})` : ""}</h3><div class="tw">${PAL.decoupe(cp, 760)}</div>`; }
    }
    if (Array.isArray(r.courses) && r.courses.length) h += `<h3>Liste de courses</h3><div class="tw"><table><tr><th>Article</th><th>Qté</th><th>Où</th><th>Prix ≈</th></tr>${r.courses.map((x) => `<tr><td>${esc(x.article)}</td><td>${esc(x.quantite)}</td><td>${esc(x.ou)}</td><td>${esc(x.prix_estime)}</td></tr>`).join("")}</table></div>`;
    if (Array.isArray(r.outils) && r.outils.length) h += `<h3>Outils</h3><ul>${r.outils.map((o) => `<li>${esc(o.outil || o)}${o.indispensable === false ? " <span class='muted'>(facultatif)</span>" : ""}</li>`).join("")}</ul>`;
    if (Array.isArray(r.etapes) && r.etapes.length) h += `<h3>Fabrication pas à pas</h3><ol>${r.etapes.map((e) => `<li><b>${esc(e.titre)}</b> — ${esc(e.detail)}</li>`).join("")}</ol>`;
    const list = (t, a) => Array.isArray(a) && a.length ? `<h3>${t}</h3><ul>${a.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : "";
    h += list("Ponçage", r.poncage) + list("Finition / traitement", r.finition);
    if (Array.isArray(r.securite) && r.securite.length) h += `<div class="warn"><b>Sécurité</b><ul>${r.securite.map((m) => `<li>${esc(m)}</li>`).join("")}</ul></div>`;
    if (r.perso) { if (r.notes) h += `<h3>Notes</h3><p style="white-space:pre-wrap">${esc(r.notes)}</p>`; }
    else h += `<p class="muted">Fiche générée par IA : vérifie les cotes et la faisabilité avant de couper.</p>`;
    return h;
  }

  // ---------- projets ----------
  // petit message en bas de l'écran (bien visible sur téléphone)
  function toast(t, ms) { let d = document.getElementById("toastG"); if (!d) { d = document.createElement("div"); d.id = "toastG"; d.setAttribute("role", "status"); d.style.cssText = "position:fixed;left:50%;bottom:84px;transform:translateX(-50%);background:#2f5d2f;color:#fff;padding:11px 18px;border-radius:20px;font-size:16px;z-index:20001;box-shadow:0 4px 14px rgba(0,0,0,.3);max-width:90vw;text-align:center;pointer-events:none"; document.body.appendChild(d); } d.textContent = t; d.style.display = "block"; clearTimeout(d._t); d._t = setTimeout(() => { d.style.display = "none"; }, ms || 2600); }
  window.toast = toast;
  const memeProjet = (a, b) => a.type === b.type && (a.type === "ia" || a.type === "perso" ? a.titre === b.titre && JSON.stringify(a.result || {}) === JSON.stringify(b.result || {}) : a.src === b.src && a.id === b.id && JSON.stringify(a.params || {}) === JSON.stringify(b.params || {}));
  // le même montage est déjà dans Mes projets : le mettre à jour (le plus simple) ou en créer un deuxième
  function projetChoix(L, nv, msg) {
    const ov = document.createElement("div"); ov.id = "projChoix";
    ov.style.cssText = "position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:12px";
    ov.innerHTML = `<div class="wf" role="dialog" aria-label="Déjà dans Mes projets"><b style="font-size:18px">Ce montage est déjà dans Mes projets</b><p class="muted" style="margin:6px 0 10px">Mettre ce projet à jour avec ces réglages (son historique est gardé), ou en créer un deuxième (pour un 2e appareil, par exemple).</p>
      <div class="btns" style="flex-direction:column;align-items:stretch">${L.slice(0, 4).map((q) => `<button class="btn" data-pmaj="${esc(String(q.uid))}">Mettre à jour « ${esc(nomProjet(q))} »${q.date ? ` (du ${esc(q.date)})` : ""}</button>`).join("")}<button class="btn sec" id="pcNouv">Créer un deuxième projet</button><button class="btn sec" id="pcAnn">Annuler</button></div></div>`;
    document.body.appendChild(ov); ovOpen(ov, () => ov.remove());
    ov.addEventListener("click", (ev) => { if (ev.target === ov) ovClose(ov); });
    ov.querySelector("#pcAnn").onclick = () => ovClose(ov);
    ov.querySelector("#pcNouv").onclick = () => { ovClose(ov); saveProjet(nv, msg); };
    ov.querySelectorAll("[data-pmaj]").forEach((b) => b.onclick = () => { const q = store.get("ac_projets", []).find((x) => String(x.uid) === b.dataset.pmaj); ovClose(ov); if (!q) return;
      projetMaj(q, nv.params); toast("✔ Projet mis à jour", 3000); if (msg) { msg.innerHTML = `✔ « ${esc(nomProjet(q))} » mis à jour dans <a href="#" data-voirproj="${esc(String(q.uid))}">Mes projets</a>.`; lienProj(msg); } });
  }
  function saveProjet(p, msg) {
    const list = store.get("ac_projets", []);
    const deja = list.find((q) => memeProjet(q, p));
    if (deja) { toast("Déjà dans tes projets (" + (deja.date || "") + ")"); if (msg) msg.innerHTML = `Ce projet est déjà dans <a href="#" data-voirproj="${esc(String(deja.uid))}">Mes projets</a> (même modèle, mêmes réglages).`; lienProj(msg); return false; }
    p.uid = Date.now(); p.date = new Date().toLocaleDateString("fr-FR");
    list.unshift(p);
    if (store.set("ac_projets", list)) { toast("✔ Enregistré dans Mes projets"); if (msg) { msg.innerHTML = `✔ Enregistré dans <a href="#" data-voirproj="${p.uid}">Mes projets</a>.`; lienProj(msg); } return true; }
    toast("Mémoire pleine : supprime d'anciens projets.", 4000); if (msg) msg.textContent = "Mémoire pleine : supprime d'anciens projets."; return false;
  }
  function lienProj(msg) { const a = msg && msg.querySelector("[data-voirproj]"); if (a) a.onclick = (e) => { e.preventDefault(); const l2 = store.get("ac_projets", []); S.view = "projets"; S.sel = null; S.projet = l2.find((q) => String(q.uid) === a.dataset.voirproj) || null; render(); window.scrollTo(0, 0); }; }
  // ---------- projet personnel : saisie libre (fonctionne sans IA), complété par l'IA si elle est allumée ----------
  const PCATS = ["Meuble", "Objet", "Électronique", "Tournage", "Métal", "Résine", "Jardin", "Rénovation", "Autre"];
  const lignesDe = (a, f) => (Array.isArray(a) ? a : []).map(f).join("\n");
  const decoupe = (t) => String(t || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const champs = (l, n) => { const c = l.split(/\s*;\s*/); while (c.length < n) c.push(""); return c; };
  function persoVersForm(r) { return {
    debit: lignesDe(r.debit, (d) => [d.piece, d.qte, d.longueur, d.largeur, d.epaisseur, d.materiau].map((x) => x == null ? "" : x).join(" ; ")),
    courses: lignesDe(r.courses, (x) => [x.article, x.quantite, x.ou, x.prix_estime].map((y) => y == null ? "" : y).join(" ; ")),
    outils: lignesDe(r.outils, (o) => o.outil || o), etapes: lignesDe(r.etapes, (e) => (e.titre || "") + (e.detail ? " : " + e.detail : "")),
    finition: lignesDe(r.finition, (x) => x), securite: lignesDe(r.securite, (x) => x) }; }
  function formVersPerso(base) {
    const v = (id) => ($("#" + id) || {}).value || "", r = Object.assign({}, base, { perso: true });
    ["titre", "resume", "niveau", "temps", "dimensions_hors_tout", "notes"].forEach((k) => { r[k] = v("pf_" + k).trim(); }); r.cat = v("pf_cat");
    r.debit = decoupe(v("pf_debit")).map((l) => { const c = champs(l, 6); return { piece: c[0], qte: c[1] || "1", longueur: c[2], largeur: c[3], epaisseur: c[4], materiau: c[5] }; });
    r.courses = decoupe(v("pf_courses")).map((l) => { const c = champs(l, 4); return { article: c[0], quantite: c[1], ou: c[2], prix_estime: c[3] }; });
    r.outils = decoupe(v("pf_outils")).map((o) => ({ outil: o }));
    r.etapes = decoupe(v("pf_etapes")).map((l) => { const i = l.indexOf(" : "); return i > 0 ? { titre: l.slice(0, i), detail: l.slice(i + 3) } : { titre: l, detail: "" }; });
    r.finition = decoupe(v("pf_finition")); r.securite = decoupe(v("pf_securite"));
    return r;
  }
  function promptPerso(r) {
    const vide = (x) => x == null || x === "" || (Array.isArray(x) && !x.length);
    const manque = ["resume", "dimensions_hors_tout", "debit", "courses", "outils", "etapes", "finition", "securite"].filter((k) => vide(r[k]));
    const q = Object.assign({}, r); delete q.perso; delete q.notes;
    return `Voici mon projet de fabrication (catégorie : ${r.cat || "?"}), au format JSON :\n${JSON.stringify(q, null, 1)}\n\nComplète-le et corrige ce qui serait faux ou dangereux, en gardant mes choix (titre, cotes, matériaux). ${manque.length ? "Remplis en priorité : " + manque.join(", ") + ". " : ""}${r.cat === "Électronique" ? "C'est un montage électronique : mets les composants avec leur référence dans « courses » (article, quantite, ou, prix_estime), le câblage broche par broche et le programme dans « etapes », les précautions électriques dans « securite ». " : ""}Réponds UNIQUEMENT par un objet JSON avec exactement ces clés : titre, resume, niveau, temps, dimensions_hors_tout, debit (liste de {piece, qte, longueur, largeur, epaisseur, materiau}, cotes en mm), courses (liste de {article, quantite, ou, prix_estime}), outils (liste de {outil}), etapes (liste de {titre, detail}), finition (liste de textes), securite (liste de textes). En français, matériaux et magasins grand public en France.`;
  }
  function fusionIA(r, j) { const vide = (x) => x == null || x === "" || (Array.isArray(x) && !x.length); const pris = [];
    ["titre", "resume", "niveau", "temps", "dimensions_hors_tout", "debit", "courses", "outils", "etapes", "finition", "securite"].forEach((k) => { if (vide(r[k]) && !vide(j[k])) { r[k] = j[k]; pris.push(k); } }); return pris; }
  function lireJSON(t) { const a = t.indexOf("{"), b = t.lastIndexOf("}"); if (a < 0 || b < a) throw new Error("Pas de JSON dans le texte collé."); return JSON.parse(t.slice(a, b + 1)); }
  function renderPersoEdit() {
    const E = S.persoEdit, r = E.result, F = persoVersForm(r), ta = (id, rows, ph, val) => `<textarea id="${id}" rows="${rows}" placeholder="${esc(ph)}" style="width:100%">${esc(val || "")}</textarea>`;
    const inp = (id, ph, val) => `<input id="${id}" placeholder="${esc(ph)}" value="${esc(val || "")}" style="width:100%;padding:8px;margin:2px 0">`;
    let h = `<button class="back">← Mes projets</button><h2>${E.uid ? "Modifier mon projet" : "Nouveau projet personnel"}</h2><p class="muted">Un meuble, un objet, une carte électronique… à toi : décris-le avec tes cotes, tes pièces, ta liste de courses et tes étapes. Tout est facultatif sauf le titre ; tu pourras le modifier à tout moment. ${iaOn() ? "L'IA (allumée) peut compléter ce qui manque." : "Avec le bouton « IA » allumé, l'IA pourra compléter ce qui manque."}</p>
      <div class="panel"><label>Titre</label>${inp("pf_titre", "Ex. : meuble de salle de bain suspendu", r.titre)}<label>Catégorie</label><select id="pf_cat" class="f" style="width:100%;padding:8px">${PCATS.map((c) => `<option ${c === (r.cat || "Meuble") ? "selected" : ""}>${c}</option>`).join("")}</select>
      <label>Description</label>${ta("pf_resume", 2, "À quoi il sert, style, contraintes…", r.resume)}
      <div style="display:flex;gap:6px;flex-wrap:wrap"><div style="flex:1;min-width:140px"><label>Dimensions hors tout</label>${inp("pf_dimensions_hors_tout", "ex. 800 × 450 × 500 mm", r.dimensions_hors_tout)}</div><div style="flex:1;min-width:100px"><label>Niveau</label>${inp("pf_niveau", "débutant…", r.niveau)}</div><div style="flex:1;min-width:100px"><label>Temps</label>${inp("pf_temps", "ex. 2 jours", r.temps)}</div></div></div>
      <div class="panel"><h3 style="margin-top:0">Pièces à débiter</h3><p class="muted" style="margin:0">Une pièce par ligne : <b>nom ; quantité ; longueur ; largeur ; épaisseur ; matériau</b> (mm).</p>${ta("pf_debit", 4, "côté ; 2 ; 600 ; 400 ; 18 ; contreplaqué peuplier", F.debit)}
      <h3>Liste de courses</h3><p class="muted" style="margin:0">Un article par ligne : <b>article ; quantité ; où ; prix</b>.</p>${ta("pf_courses", 4, "vis 4 × 40 ; 1 boîte ; Leroy Merlin ; 6 €", F.courses)}
      <h3>Outils</h3>${ta("pf_outils", 3, "un outil par ligne", F.outils)}
      <h3>Étapes</h3><p class="muted" style="margin:0">Une étape par ligne : <b>titre : détail</b>.</p>${ta("pf_etapes", 5, "Débit : couper les côtés à la scie circulaire avec un guide", F.etapes)}
      <h3>Finition</h3>${ta("pf_finition", 2, "une ligne par couche ou produit", F.finition)}<h3>Sécurité</h3>${ta("pf_securite", 2, "une précaution par ligne", F.securite)}
      <h3>Notes</h3>${ta("pf_notes", 3, "idées, fournisseurs, mesures prises sur place…", r.notes)}</div>
      <div class="btns"><button class="btn" id="pfSave">Enregistrer dans mes projets</button>${iaOn() ? `<button class="btn sec" id="pfIA">Compléter avec l'IA</button>` : ""}</div><div id="pfMsg" class="muted"></div><div id="pfIABox"></div>`;
    $app.innerHTML = h;
    const M = $("#pfMsg");
    $(".back").onclick = () => { S.persoEdit = null; render(); };
    $("#pfSave").onclick = () => { const r2 = formVersPerso(r); if (!r2.titre) { M.textContent = "Donne au moins un titre."; return; }
      const list = store.get("ac_projets", []), i = E.uid ? list.findIndex((p) => p.uid === E.uid) : -1, base = i >= 0 ? list[i] : {};
      const p = Object.assign({}, base, { type: "ia", titre: r2.titre, result: r2, cat: r2.cat });
      if (i >= 0) { list[i] = p; store.set("ac_projets", list); } else saveProjet(p, null);
      const l2 = store.get("ac_projets", []); S.persoEdit = null; S.view = "projets"; S.projet = l2.find((q) => q.uid === (E.uid || l2[0].uid)) || null; render(); window.scrollTo(0, 0); };
    if ($("#pfIA")) $("#pfIA").onclick = async () => { const r2 = formVersPerso(r); Object.assign(r, r2); const m = mode(), bx = $("#pfIABox");
      if (!m) { M.textContent = "Choisis d'abord comment utiliser l'IA (Réglages › IA)."; return; }
      const applique = (j) => { const pris = fusionIA(r, j); renderPersoEdit(); $("#pfMsg").textContent = pris.length ? "Complété par l'IA : " + pris.join(", ") + ". Vérifie avant d'enregistrer." : "L'IA n'a rien ajouté (tout était déjà rempli)."; };
      if (m === "cle") { if (!key()) { M.textContent = "Ajoute ta clé API dans Réglages."; return; } M.innerHTML = `<span class="spin"></span>L'IA complète ton projet…`; try { applique(await claude(promptPerso(r), null, 8000)); } catch (er) { M.textContent = "Échec : " + er.message; } return; }
      await envoyerClaude({ texte: promptPerso(r) }, M);
      bx.innerHTML = `<div class="panel"><p>Quand l'IA a répondu, copie toute sa réponse et colle-la ici :</p><textarea id="pfCol" rows="5" style="width:100%"></textarea><div class="btns"><button class="btn sec" id="pfLire">Lire la réponse de l'IA</button></div></div>`;
      $("#pfLire").onclick = () => { try { applique(lireJSON($("#pfCol").value)); } catch (er) { M.textContent = "Réponse illisible : " + er.message; } }; };
  }
  // montage enregistré dans Mes projets : de quoi afficher sa partie « Programme »
  const elecProjet = (p, k) => ({ id: p.id, projetUid: p.uid, titre: p.titre, code: k.code || "", biblio: k.biblio || [], code2: (k.B && k.B.code2) || null, titre2: k.B && k.B.titre2, biblio2: (k.B && k.B.biblio2) || [] });
  // projet partagé (fichier, onglet Partage) : ce qui fait le projet, rien de personnel ni de secret
  const SECRETS_PARAMS = ["appli", "sujet", "wifi", "ip", "ipbox", "ipfixe", "nouveau"];
  // historique partagé : jamais une valeur secrète (même notée par une version d'avant la 9.42), ni les copies de programme
  const evolPropre = (E) => (Array.isArray(E) ? E : []).filter((x) => x && x.quoi && !/^(Programme |Dossier)/.test(String(x.quoi))).map((x) => ({ t: Number(x.t) || 0, v: String(x.v || "").slice(0, 12),
    quoi: String(x.quoi).replace(/Wi-Fi de la box : [^;]*/g, "Wi-Fi de la box").replace(/(Sujet des alertes|Nom secret de cet appareil|Adresse fixe de l'appareil|Adresse de la box) : [^;]*/g, "$1 : changé").slice(0, 300) })).slice(-40);
  const adaptPropres = (A) => (Array.isArray(A) ? A : []).filter((a) => a && typeof a === "object").map((a) => { const b = JSON.parse(JSON.stringify(a)); if (b.programme) b.programme = masqueCode(b.programme); if (b.programme2) b.programme2 = masqueCode(b.programme2); return b; });
  function projetPourPartage(p) {
    const q = {};
    ["type", "src", "id", "titre", "nom", "params", "result", "adaptations", "origine", "cat"].forEach((k) => { if (p[k] != null) q[k] = JSON.parse(JSON.stringify(p[k])); });
    if (q.params) SECRETS_PARAMS.forEach((k) => delete q.params[k]);
    if (q.adaptations) q.adaptations = adaptPropres(q.adaptations);
    q.evol = evolPropre(p.evol);
    q.partage = { t: Date.now(), v: APP_VERSION, de: String(store.get("ac_pseudo", "") || "").slice(0, 40) };
    return q;
  }
  // projet reçu (fichier, onglet Partage) : jamais les secrets de quelqu'un d'autre ; un montage connecté reçoit les siens
  function projetRecu(q0) {
    const q = JSON.parse(JSON.stringify(q0 && typeof q0 === "object" ? q0 : {}));
    ["uid", "dossierH", "dossierT", "dossierN", "dossierB", "photos", "thumbOrig", "statut", "notes", "finition", "jour"].forEach((k) => delete q[k]);
    if (q.thumb && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(String(q.thumb))) delete q.thumb;
    q.titre = String(q.titre || q.nom || "Projet reçu").slice(0, 160);
    if (q.nom != null) { q.nom = String(q.nom).replace(/\s+/g, " ").trim().slice(0, 80); if (!q.nom) delete q.nom; }
    q.evol = evolPropre(q.evol); if (q.adaptations) q.adaptations = adaptPropres(q.adaptations);
    if (q.partage) q.partage = { t: Number(q.partage.t) || 0, v: String(q.partage.v || "").slice(0, 12), de: String(q.partage.de || "").slice(0, 40) };
    if (q.params && typeof q.params === "object") { SECRETS_PARAMS.forEach((k) => delete q.params[k]);
      if (q.type === "elec" && window.KIT && KIT.KITS[q.id] && (KIT.CONNECTES || []).includes(q.id)) { q.params.nouveau = 1; assurerSujets(q.id, q.params); delete q.params.nouveau; } }
    q.recu = Date.now(); q.date = new Date().toLocaleDateString("fr-FR");
    return q;
  }
  // fichier de projet joint dans l'onglet Partage (même fait par une version d'avant la 9.42) : nettoyé avant l'envoi
  function projetFichierPropre(q0) {
    const q = JSON.parse(JSON.stringify(q0 && typeof q0 === "object" ? q0 : {}));
    ["uid", "dossierH", "dossierT", "dossierN", "dossierB", "photos", "thumbOrig", "thumb", "statut", "notes", "finition", "jour"].forEach((k) => delete q[k]);
    if (q.params && typeof q.params === "object") SECRETS_PARAMS.forEach((k) => delete q.params[k]);
    q.evol = evolPropre(q.evol); if (q.adaptations) q.adaptations = adaptPropres(q.adaptations);
    return q;
  }
  function ajouteProjetRecu(q0) { const q = projetRecu(q0); q.uid = Date.now(); const L = store.get("ac_projets", []); L.unshift(q); if (!store.set("ac_projets", L)) throw new Error("mémoire pleine"); return q; }
  // ---------- nom du projet (9.42) : un nom à soi, pour le distinguer du montage d'origine (surtout quand on le partage) ----------
  function nomProjet(p) { return String((p && (p.nom || p.titre)) || "Projet"); }
  function enteteNom(p) { return p && p.nom ? `<h1>${esc(p.nom)}</h1><p class="muted">D'après « ${esc(p.titre || "")} » (Atelier Créateur)</p>` : ""; }
  function nomPanelHTML(p) {
    const r = p.partage ? `<br><span class="muted" style="font-size:13.5px">📥 Reçu${p.partage.de ? " de " + esc(p.partage.de) : ""}${p.recu ? " le " + esc(new Date(p.recu).toLocaleDateString("fr-FR")) : ""}${p.partage.v ? " (Atelier Créateur " + esc(p.partage.v) + ")" : ""}</span>` : "";
    return `<div class="panel noprint" id="nomP"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="font-size:18px;flex:1;min-width:160px" id="nomPT">${esc(nomProjet(p))}</b><button class="btn sec" id="renP" style="padding:4px 12px">✏️ Renommer</button></div>${p.nom ? `<span class="muted" style="font-size:13.5px">D'après « ${esc(p.titre)} »</span>` : ""}${r}</div>`;
  }
  function bindNomProjet(p) {
    const b = $("#renP"); if (!b) return;
    const refait = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };
    b.onclick = () => { const bx = $("#nomP");
      bx.innerHTML = `<label for="renT"><b>Nom du projet</b></label><input id="renT" maxlength="80" style="width:100%;padding:8px" value="${esc(nomProjet(p))}"><p class="muted" style="font-size:13.5px;margin:4px 0">Un nom à toi (ex. « Station météo de l'atelier + bouton écran ») : si tu partages ce projet, les autres le distinguent du montage d'origine, qui reste indiqué (« d'après… »).</p><div class="btns"><button class="btn" id="renOk">Enregistrer le nom</button>${p.nom ? `<button class="btn sec" id="renDef">Reprendre le nom d'origine</button>` : ""}<button class="btn sec" id="renNo">Annuler</button></div>`;
      const t = $("#renT"); t.focus(); t.select();
      $("#renOk").onclick = () => { renommerProjet(p, t.value); refait(); };
      t.onkeydown = (e) => { if (e.key === "Enter") { renommerProjet(p, t.value); refait(); } };
      if ($("#renDef")) $("#renDef").onclick = () => { renommerProjet(p, ""); refait(); };
      $("#renNo").onclick = refait; };
  }
  function renommerProjet(p, v) {
    const L = store.get("ac_projets", []), i = L.findIndex((q) => q.uid === p.uid); if (i < 0) return false;
    v = String(v || "").replace(/[\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
    if (v === String(p.titre || "").trim() || v === nomCourtProjet({ titre: p.titre })) v = "";
    if ((p.nom || "") === v) return false;
    const avant = nomProjet(p);
    if (p.dossierT && !p.dossierN && window.DOSSIER) { p.dossierN = nomProjetDossier(p); p.dossierB = DOSSIER.nomCroquis(nomCourtProjet(p)); }   // le dossier sur l'ordinateur garde son nom
    if (v) p.nom = v; else delete p.nom;
    evolutionAjoute(p, { quoi: "Renommé : « " + avant + " » → « " + nomProjet(p) + " »" });
    L[i] = p; store.set("ac_projets", L); if (S.projet && S.projet.uid === p.uid) S.projet = p;
    toast(v ? "✔ Projet renommé : « " + v + " »" : "✔ Nom d'origine repris", 2500); return true;
  }
  // ---------- adapter un projet avec l'IA (9.42) : un montage (pièces, câblage, programme complet) ou une fiche bois ----------
  // L'IA ne reçoit jamais de secret : le programme part avec « MaBox », « motdepasse », « (à prendre dans l'appli) ».
  const SYSTEM_ELEC = `Tu es un électronicien qui aide un bricoleur débutant à adapter un montage Arduino / ESP32 qui fonctionne déjà. Réponds en français avec UN SEUL objet JSON valide, sans texte autour, au format :
{"titre": "nom court du montage adapté", "resume": "ce qui change, en 1 à 3 phrases", "realisable": true, "ajouts": [{"piece": "désignation précise", "qte": 1, "prix": 2.5, "ref": "référence ou modèle courant", "ou": "où l'acheter en France"}], "retraits": ["pièce du montage d'origine devenue inutile"], "cablage": [{"de": "pièce : broche", "vers": "GPIO 27, 3V3, 5V ou GND"}], "montage": ["étape concrète"], "essais": [["ce qu'on fait", "ce qu'on doit voir"]], "programme": "LE PROGRAMME COMPLET", "remarques": "limites, précautions"}
Règles :
- Ne change que ce qui est demandé, garde tout ce qui marche. Le programme est COMPLET (jamais « le reste ne change pas »), il compile dans Arduino IDE 2 avec le paquet esp32 3.3.x (ou pour la carte Arduino Nano) et les mêmes bibliothèques quand c'est possible.
- Garde telles quelles les lignes WIFI_NOM, WIFI_MDP, WIFI_SSID, WIFI_PASS, APPLI_SUJET, NTFY_SUJET, NOM_RESEAU, IP_FIXE, IP_APPAREIL : l'appli y remet elle-même les vraies valeurs. N'écris jamais de vrai mot de passe.
- Broches : seulement celles indiquées comme libres ; jamais GPIO 6 à 11 (mémoire flash) ; éviter 0, 2, 12 et 15 (démarrage) ; 34 à 39 sont des entrées seules, sans résistance de tirage interne. Un bouton se câble entre la broche et GND, pinMode(…, INPUT_PULLUP), avec un anti-rebond dans le programme.
- Un bouton à utiliser boîtier fermé est en façade du boîtier : jamais le bouton BOOT ou EN de la carte.
- Pas de 230 V ajouté sans le dire clairement dans "remarques". Si la demande est dangereuse ou impossible : "realisable": false et l'explication dans "resume".`;
  const GPIO_ESP_LIBRES = [13, 14, 16, 17, 18, 19, 23, 25, 26, 27, 32, 33], GPIO_ESP_ENTREES = [34, 35, 36, 39];
  function brochesKit(k) {
    const pris = new Set(); (k.B.fils || []).forEach((f) => { const m = /GPIO\s*(\d+)/i.exec(f.b || ""); if (m) pris.add(+m[1]); else { const n = /mcu\.([AD]\d+)/.exec(f.b || ""); if (n) pris.add(n[1]); } });
    const nano = (k.B.blocs || []).some((b) => b.id === "mcu" && b.k === "nano");
    const libres = nano ? ["D2", "D3", "D4", "D5", "D6", "D7", "D8", "D9", "D10", "D11", "D12", "D13", "A0", "A1", "A2", "A3", "A6", "A7"].filter((x) => !pris.has(x)) : GPIO_ESP_LIBRES.filter((x) => !pris.has(x)).map((x) => "GPIO " + x).concat(GPIO_ESP_ENTREES.filter((x) => !pris.has(x)).map((x) => "GPIO " + x + " (entrée seule)"));
    return { nano, pris: [...pris], libres };
  }
  const reglagesTxt = (k) => (k.K.params || []).filter((d) => d.prog && (!d.si || d.si(k.p)) && (!d.quand || d.quand(k)) && !/^(appli|sujet|wifi|ip|ipbox)$/.test(d.id)).map((d) => { const v = k.p[d.id]; const o = d.options && d.options.find((x) => String(x[0]) === String(v)); return "- " + d.label + " : " + (o ? o[1] : String(v == null ? "valeur prévue" : v) + (d.unit ? " " + d.unit : "")); });
  function promptAdapte(p, k, demande) {
    const b = brochesKit(k), pieces = (k.bom || []).map((x) => "- " + x[1] + " × " + x[0]).slice(0, 40), cab = (k.B.blocs || []).flatMap((bl) => (bl.pins || []).map(([lab, net]) => { const f = (k.B.fils || []).find((q) => q.a === bl.id + "." + lab); return f ? "- " + (bl.titre || bl.id) + " : " + lab + " → " + f.b.replace(/^mcu\./, "") : net ? "- " + (bl.titre || bl.id) + " : " + lab + " → " + net : ""; })).filter(Boolean).slice(0, 60);
    return `Mon montage (appli Atelier Créateur) : « ${p.titre} »${p.nom ? " (je l'appelle « " + p.nom + " »)" : ""}.
Carte : ${b.nano ? "Arduino Nano" : "ESP32 DevKit 38 broches"}.
Pièces :
${pieces.join("\n")}
Câblage actuel :
${cab.join("\n")}
Broches libres : ${b.libres.join(", ") || "aucune"}.
${reglagesTxt(k).length ? "Réglages du programme :\n" + reglagesTxt(k).join("\n") + "\n" : ""}
Ce que je veux changer : « ${demande} »

Programme actuel (complet) :
\`\`\`cpp
${masqueTexte(k.code || "")}
\`\`\`
${k.B.code2 ? "(Ce montage a aussi un 2e programme, pour une 2e carte : ne le change pas.)\n" : ""}Réponds avec l'objet JSON demandé ; le programme complet adapté va dans "programme".`;
  }
  // réponse de l'IA (objet, ou texte collé) → adaptation vérifiée
  function lireAdaptation(rep, k) {
    let o = rep; const txt = typeof rep === "string" ? rep : "";
    // blocs ```langage … ``` d'une réponse collée (JSON d'un côté, programme de l'autre)
    const blocs = [...txt.matchAll(/(?:^|\n)[ \t]*```([\w+-]*)[^\n]*\n([\s\S]*?)\n?[ \t]*```/g)].map((m) => ({ lang: m[1].toLowerCase(), code: m[2] }));
    if (typeof rep === "string") { const j = blocs.find((x) => x.lang === "json"); try { o = j ? JSON.parse(j.code) : lireJSON(rep); } catch (e) { try { o = lireJSON(j ? j.code : rep); } catch (e2) { o = {}; } } }
    o = o && typeof o === "object" ? o : {};
    let prog = typeof o.programme === "string" ? o.programme : "";
    if (!/void\s+setup\s*\(/.test(prog)) { const c = blocs.find((x) => x.lang !== "json" && /void\s+setup\s*\(/.test(x.code)); if (c) prog = c.code; }
    const L = (x) => (Array.isArray(x) ? x : []), S = (x, n) => String(x == null ? "" : x).slice(0, n || 400);
    const a = { titre: S(o.titre, 120), resume: S(o.resume, 1200), realisable: o.realisable !== false,
      ajouts: L(o.ajouts).slice(0, 30).map((x) => ({ piece: S(x && (x.piece || x.nom), 160), qte: Math.max(1, Math.min(100, Number(x && x.qte) || 1)), prix: Math.max(0, Math.min(500, Number(x && x.prix) || 0)), ref: S(x && x.ref, 160), ou: S(x && x.ou, 80) })).filter((x) => x.piece),
      retraits: L(o.retraits).slice(0, 30).map((x) => S(typeof x === "string" ? x : x && (x.piece || x.nom), 160)).filter(Boolean),
      cablage: L(o.cablage).slice(0, 40).map((x) => ({ de: S(x && x.de, 160), vers: S(x && x.vers, 80) })).filter((x) => x.de && x.vers),
      montage: L(o.montage).slice(0, 30).map((x) => S(x, 400)).filter(Boolean), essais: L(o.essais).slice(0, 20).map((x) => Array.isArray(x) ? [S(x[0], 200), S(x[1], 200)] : [S(x, 200), ""]).filter((x) => x[0]),
      remarques: S(o.remarques, 1200), programme: S(prog, 120000), verifs: [] };
    const V = a.verifs, b = brochesKit(k);
    if (!a.realisable) V.push(["ko", "L'IA juge la demande non réalisable : " + (a.resume || "voir sa réponse")]);
    if (!/void\s+setup\s*\(/.test(a.programme) || !/void\s+loop\s*\(/.test(a.programme)) V.push(["ko", "Pas de programme complet dans la réponse (setup et loop) : redemande en insistant sur « le programme COMPLET »."]);
    const gp = new Set(); a.cablage.forEach((c) => { const m = /GPIO\s*(\d+)/i.exec(c.vers); if (m) gp.add(+m[1]); });
    (a.programme.match(/pinMode\s*\(\s*(\d+)\s*,\s*(\w+)\s*\)/g) || []).forEach((x) => { const m = /pinMode\s*\(\s*(\d+)\s*,\s*(\w+)/.exec(x); const n = +m[1]; gp.add(n); if (n >= 34 && n <= 39 && /OUTPUT/.test(m[2])) V.push(["ko", "GPIO " + n + " ne peut pas être une sortie (entrée seule)."]); if (n >= 34 && n <= 39 && /PULLUP/.test(m[2])) V.push(["att", "GPIO " + n + " n'a pas de résistance de tirage interne : ajouter 10 kΩ entre la broche et 3V3."]); });
    if (!b.nano) gp.forEach((n) => { if (n >= 6 && n <= 11) V.push(["ko", "GPIO " + n + " est réservée à la mémoire de la carte : la carte ne démarrerait plus."]); else if ([0, 2, 12, 15].includes(n)) V.push(["att", "GPIO " + n + " sert au démarrage de la carte : à éviter (risque que la carte ne démarre plus)."]); });
    a.cablage.forEach((c) => { const m = /GPIO\s*(\d+)/i.exec(c.vers); if (m && b.pris.includes(+m[1]) && !a.retraits.length) V.push(["att", "GPIO " + m[1] + " est déjà utilisée par le montage (" + c.de + ") : vérifier."]); });
    if (/(?:WIFI_MDP|WIFI_PASS)\s*=\s*"(?!motdepasse"|MotDePasse"|MOT_DE_PASSE_WIFI")[^"]+"/.test(a.programme)) V.push(["att", "Le programme contient un mot de passe Wi-Fi : l'appli remet le tien à la copie, celui-ci sera remplacé."]);
    const libs = (a.programme.match(/#include\s*<([^>]+)\.h>/g) || []).map((x) => x.replace(/#include\s*</, "").replace(/\.h>$/, "")), connues = (k.code.match(/#include\s*<([^>]+)\.h>/g) || []).map((x) => x.replace(/#include\s*</, "").replace(/\.h>$/, ""));
    const nouv = [...new Set(libs.filter((x) => !connues.includes(x) && !/^(Arduino|Wire|SPI|WiFi|WebServer|HTTPClient|ESPmDNS|Preferences|time|math|BLEDevice|BLEServer|BLEUtils|BLE2902|esp_\w+|driver\/\w+|EEPROM|avr\/\w+)$/.test(x)))];
    if (nouv.length) V.push(["att", "Nouvelle(s) bibliothèque(s) à installer dans Arduino IDE (Outils › Gérer les bibliothèques) : " + nouv.join(", ") + "."]);
    return a;
  }
  // programme adapté → avec les valeurs de ce projet (nom secret, sujet, réseau) ; le Wi-Fi est ajouté à la copie (codeSortie)
  function progAdapte(a, k) {
    let c = String(a.programme || "");
    const prend = (re) => { const m = String(k.code || "").match(re); if (m) c = c.replace(re, m[0]); };
    [/const char\* APPLI_SUJET = "[^"\n]*";/, /const char\* NTFY_SUJET = "[^"\n]*";/, /const char\* NOM_RESEAU = "[^"\n]*";/, /const bool IP_FIXE = (?:true|false);/, /const uint8_t IP_APPAREIL\[4\] = \{[^}]*\}, IP_BOX\[4\] = \{[^}]*\};/].forEach(prend);
    return c;
  }
  const adaptActive = (p) => (p.adaptations || []).filter((a) => a && a.actif && a.programme).slice(-1)[0] || null;
  function adaptationHTML(p, k) {
    const a = adaptActive(p), L = (p.adaptations || []).filter((x) => x && x.programme);
    let h = "";
    if (a) {
      const fr2 = (x) => String(x).replace(".", ",");
      h += `<div class="panel" id="adaptP" style="border-left:4px solid #7048e8"><h3 style="margin-top:0">🤖 Version adaptée${a.titre ? " : " + esc(a.titre) : ""}</h3><p class="muted" style="margin:2px 0 8px">Demandé le ${esc(new Date(a.t).toLocaleDateString("fr-FR"))} : « ${esc(a.demande || "")} »</p>${a.resume ? `<p>${esc(a.resume)}</p>` : ""}
        <p class="warn">Programme écrit par l'IA, <b>non vérifié</b> : dans Arduino IDE, d'abord « Vérifier » (✓). En cas d'erreur, copie le message d'erreur dans l'IA. Le montage d'origine reste disponible (bouton en bas).</p>
        ${(a.verifs || []).map(([n, t]) => `<p class="${n === "ko" ? "warn" : "lim"}">${n === "ko" ? "⛔ " : "⚠ "}${esc(t)}</p>`).join("")}
        ${a.ajouts.length ? `<h4>À ajouter</h4><div class="tw"><table><tr><th>Pièce</th><th>Qté</th><th>Prix ≈</th><th>Référence, où</th></tr>${a.ajouts.map((x) => `<tr><td>${esc(x.piece)}</td><td>${x.qte}</td><td>${x.prix ? fr2(x.prix) + " €" : "—"}</td><td>${esc([x.ref, x.ou].filter(Boolean).join(" · "))}</td></tr>`).join("")}</table></div>` : ""}
        ${a.retraits.length ? `<h4>Plus besoin</h4><ul>${a.retraits.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
        ${a.cablage.length ? `<h4>Câblage à ajouter ou changer</h4><ul>${a.cablage.map((x) => `<li>${esc(x.de)} → <b>${esc(x.vers)}</b></li>`).join("")}</ul>` : ""}
        ${a.montage.length ? `<h4>Montage</h4><ol>${a.montage.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
        ${a.essais.length ? `<h4>Essais</h4><ul>${a.essais.map((x) => `<li>${esc(x[0])}${x[1] ? " → " + esc(x[1]) : ""}</li>`).join("")}</ul>` : ""}
        ${a.remarques ? `<p class="lim">${esc(a.remarques)}</p>` : ""}
        <h4>Programme adapté</h4><pre class="codebox" style="max-height:340px;overflow:auto"><code>${esc(window.WIFI && WIFI.affiche ? WIFI.affiche(progAdapte(a, k), wifiDe(k)) : progAdapte(a, k))}</code></pre>
        <div class="btns noprint"><button class="btn" id="adCop">Copier le programme adapté</button><button class="btn sec" id="adIno">Télécharger (.ino)</button><button class="btn sec" id="adOff">Revenir au montage d'origine</button></div><p id="adMsg" class="muted"></p></div>`;
    } else if (L.length) h += `<div class="panel noprint"><b>🤖 Versions adaptées par l'IA</b> (le montage d'origine est affiché) :<ul>${L.map((x) => `<li>${esc(new Date(x.t).toLocaleDateString("fr-FR"))} : « ${esc(x.demande || x.titre || "")} » <a href="#" data-adon="${esc(String(x.t))}">reprendre cette version</a> · <a href="#" data-adsup="${esc(String(x.t))}">supprimer</a></li>`).join("")}</ul></div>`;
    return h;
  }
  function adapteHTML(p) {
    if (!iaOn() || !mode()) return `<details class="panel noprint"><summary><b>🤖 Adapter ce montage avec une IA</b></summary><p style="font-size:14px">Ajouter un bouton en façade, retirer une sonde, changer un affichage… Avec une IA, tu le demandes en une phrase : elle propose les pièces, le câblage et le programme complet, que l'appli vérifie. Pour l'activer : Réglages › Intelligence artificielle (compte gratuit Claude, Gemini… en copier-coller, ou clé API).</p></details>`;
    return `<details class="panel noprint" id="adBox"><summary><b>🤖 Adapter ce montage avec l'IA</b></summary><p class="muted" style="font-size:14px">Décris ce que tu veux changer. L'IA reçoit les pièces, le câblage et le programme — jamais ton Wi-Fi ni tes noms secrets. Ce qu'elle propose est vérifié (broches, programme complet) puis gardé comme une version du projet : le montage d'origine reste disponible.</p>
      <textarea id="adTxt" rows="3" style="width:100%" placeholder="ex. ajouter un bouton en façade pour éteindre l'écran ; ne pas utiliser la sonde extérieure ; afficher l'humidité en grand"></textarea>
      <div class="btns"><button class="btn" id="adGo">${mode() === "cle" ? "Demander à l'IA" : "Préparer la demande pour " + esc(assist()[1])}</button></div><div id="adOut"></div></details>`;
  }
  function bindAdapte(p, k) {
    const M = () => $("#adMsg") || $("#adOut");
    const enreg = (f) => { const L = store.get("ac_projets", []), i = L.findIndex((q) => q.uid === p.uid); if (i < 0) return; f(p); L[i] = p; store.set("ac_projets", L); if (S.projet && S.projet.uid === p.uid) S.projet = p; const y = window.scrollY; render(); window.scrollTo(0, y); };
    const garde = (a, demande) => { if (!a.programme) { const o = $("#adOut"); if (o) o.innerHTML = `<p class="warn">${esc((a.verifs[0] || ["", "Réponse sans programme."])[1])}</p>`; return; }
      enreg((q) => { q.adaptations = (q.adaptations || []).map((x) => Object.assign({}, x, { actif: false })).concat([Object.assign(a, { t: Date.now(), v: APP_VERSION, demande, actif: true })]).slice(-10); evolutionAjoute(q, { quoi: "Adapté avec l'IA : « " + String(demande).slice(0, 120) + " »" }); });
      toast("🤖 Version adaptée gardée dans le projet (non vérifiée : à compiler d'abord)", 4500); };
    const go = $("#adGo");
    if (go) go.onclick = async () => { const demande = ($("#adTxt").value || "").trim(), out = $("#adOut"); if (demande.length < 5) { out.innerHTML = `<p class="muted">Décris en une phrase ce que tu veux changer.</p>`; return; }
      const txt = promptAdapte(p, k, demande);
      if (mode() === "cle") { out.innerHTML = `<p class="muted"><span class="spin"></span>L'IA adapte le montage (30 s à 2 min)…</p>`;
        try { const r = await claude(txt, null, 16000, null, SYSTEM_ELEC); garde(lireAdaptation(r, k), demande); } catch (e) { out.innerHTML = `<p class="warn">${esc(e.message || String(e))}</p>`; } return; }
      await envoyerClaude({ texte: SYSTEM_ELEC + "\n\n" + txt }, out);
      out.insertAdjacentHTML("beforeend", `<p class="muted" style="font-size:14px">La demande est copiée : colle-la dans ${esc(assist()[1])} (ou une autre IA). Quand elle a répondu, copie TOUTE sa réponse et colle-la ici :</p><textarea id="adRep" rows="5" style="width:100%"></textarea><div class="btns"><button class="btn" id="adLire">Lire la réponse de l'IA</button></div>`);
      $("#adLire").onclick = () => garde(lireAdaptation($("#adRep").value || "", k), demande); };
    const a = adaptActive(p);
    if ($("#adCop")) $("#adCop").onclick = async () => { const c = codeSortie(progAdapte(a, k), k); const ok = await copierTexte(c); M().textContent = ok ? "Programme adapté copié (avec ton Wi-Fi) : colle-le dans Arduino IDE, puis « Vérifier »." : "Copie impossible ici : utilise « Télécharger »."; if (ok && window.projetEvolution) projetEvolution(p.uid, "copie", c, k); };
    if ($("#adIno")) $("#adIno").onclick = () => { const c = codeSortie(progAdapte(a, k), k), n = (window.DOSSIER ? DOSSIER.nomCroquis(nomCourtProjet(p) + " adapte") : "programme_adapte"); dlFile(n + ".ino", c, "text/plain", M()); if (window.projetEvolution) projetEvolution(p.uid, "ino", c, k); };
    if ($("#adOff")) $("#adOff").onclick = () => enreg((q) => { (q.adaptations || []).forEach((x) => { x.actif = false; }); evolutionAjoute(q, { quoi: "Retour au montage d'origine" }); });
    document.querySelectorAll("[data-adon]").forEach((x) => x.onclick = (ev) => { ev.preventDefault(); enreg((q) => { (q.adaptations || []).forEach((y) => { y.actif = String(y.t) === x.dataset.adon; }); evolutionAjoute(q, { quoi: "Version adaptée reprise" }); }); });
    document.querySelectorAll("[data-adsup]").forEach((x) => x.onclick = (ev) => { ev.preventDefault(); if (!x.dataset.sur) { x.dataset.sur = "1"; x.textContent = "confirmer la suppression"; return; } enreg((q) => { q.adaptations = (q.adaptations || []).filter((y) => String(y.t) !== x.dataset.adsup); }); });
  }
  // fiche bois (projet créé par l'IA ou personnel) : nouvelle version de la fiche, l'ancienne gardée pour revenir en arrière
  function adapteFicheHTML(p) {
    if (!p.result || !iaOn() || !mode()) return "";
    const av = (p.adaptations || []).filter((x) => x && x.result);
    return `<details class="panel noprint" id="afBox"><summary><b>🤖 Adapter cette fiche avec l'IA</b></summary><p class="muted" style="font-size:14px">Changer une cote, un matériau, ajouter un tiroir… L'IA réécrit la fiche ; l'ancienne version est gardée.</p><textarea id="afTxt" rows="3" style="width:100%" placeholder="ex. 20 cm plus haut, en chêne massif, avec un tiroir sous le plateau"></textarea><div class="btns"><button class="btn" id="afGo">${mode() === "cle" ? "Demander à l'IA" : "Préparer la demande pour " + esc(assist()[1])}</button></div><div id="afOut"></div>${av.length ? `<p style="font-size:14px">Versions précédentes : ${av.map((x) => `<a href="#" data-afr="${esc(String(x.t))}">${esc(new Date(x.t).toLocaleDateString("fr-FR"))} (avant « ${esc(String(x.demande || "").slice(0, 40))} »)</a>`).join(" · ")}</p>` : ""}</details>`;
  }
  function bindAdapteFiche(p) {
    const go = $("#afGo"); if (!go) return;
    const enreg = (f) => { const L = store.get("ac_projets", []), i = L.findIndex((q) => q.uid === p.uid); if (i < 0) return; f(p); L[i] = p; store.set("ac_projets", L); if (S.projet && S.projet.uid === p.uid) S.projet = p; const y = window.scrollY; render(); window.scrollTo(0, y); };
    const garde = (r, demande) => { if (!r || !r.titre || !Array.isArray(r.etapes)) { $("#afOut").innerHTML = `<p class="warn">Réponse incomplète (titre et étapes) : réessaie.</p>`; return; }
      enreg((q) => { const vieux = JSON.parse(JSON.stringify(q.result)); q.adaptations = (q.adaptations || []).concat([{ t: Date.now(), v: APP_VERSION, demande, result: vieux }]).slice(-10); q.result = Object.assign({}, r, { perso: vieux.perso }); if (!q.nom) q.titre = r.titre; evolutionAjoute(q, { quoi: "Fiche adaptée avec l'IA : « " + String(demande).slice(0, 120) + " »" }); });
      toast("🤖 Fiche adaptée (l'ancienne version est gardée)", 4000); };
    go.onclick = async () => { const demande = ($("#afTxt").value || "").trim(), out = $("#afOut"); if (demande.length < 5) { out.innerHTML = `<p class="muted">Décris en une phrase ce que tu veux changer.</p>`; return; }
      const r0 = Object.assign({}, p.result); delete r0.plan_svg;
      const txt = `Voici la fiche de fabrication actuelle de mon projet (JSON) :\n${JSON.stringify(r0)}\n\nAdapte-la : « ${demande} ». Garde tout ce qui ne change pas ; recalcule les cotes, le débit, la liste de courses et les étapes qui en dépendent. Réponds avec la fiche complète, au même format JSON.`;
      if (mode() === "cle") { out.innerHTML = `<p class="muted"><span class="spin"></span>L'IA adapte la fiche…</p>`; try { garde(await claude(txt, null, 12000), demande); } catch (e) { out.innerHTML = `<p class="warn">${esc(e.message || String(e))}</p>`; } return; }
      await envoyerClaude({ texte: txt }, out);
      out.insertAdjacentHTML("beforeend", `<p class="muted" style="font-size:14px">Quand l'IA a répondu, copie toute sa réponse et colle-la ici :</p><textarea id="afRep" rows="5" style="width:100%"></textarea><div class="btns"><button class="btn" id="afLire">Lire la réponse de l'IA</button></div>`);
      $("#afLire").onclick = () => { try { garde(lireJSON($("#afRep").value || ""), demande); } catch (e) { $("#afOut").insertAdjacentHTML("beforeend", `<p class="warn">Réponse illisible : ${esc(e.message)}</p>`); } }; };
    document.querySelectorAll("[data-afr]").forEach((x) => x.onclick = (ev) => { ev.preventDefault(); enreg((q) => { const v = (q.adaptations || []).find((y) => String(y.t) === x.dataset.afr); if (!v) return; const cur = JSON.parse(JSON.stringify(q.result)); q.adaptations = q.adaptations.filter((y) => y !== v).concat([{ t: Date.now(), v: APP_VERSION, demande: "retour à la version du " + new Date(v.t).toLocaleDateString("fr-FR"), result: cur }]); q.result = v.result; if (!q.nom) q.titre = v.result.titre || q.titre; evolutionAjoute(q, { quoi: "Fiche : retour à une version précédente" }); }); });
  }
  // ---------- projet électronique « vivant » (9.41) : ses réglages se modifient dans le projet, avec un historique ----------
  // KIT.bind écrit les réglages dans « ac_kits » : pour un projet, on les écrit dans le projet lui-même
  function storeProjet(p) {
    return { get: (k, d) => (k === "ac_kits" ? { [p.id]: Object.assign({}, p.params || {}) } : store.get(k, d)),
      set: (k, v) => { if (k !== "ac_kits") return store.set(k, v); projetMaj(p, Object.assign({}, (v || {})[p.id] || {})); return true; } };
  }
  // ce qui a changé entre deux réglages, en clair (pour l'historique)
  function reglagesDiff(id, a, b) {
    const K = window.KIT && KIT.KITS[id]; if (!K) return "";
    const val = (d, v) => { if (v == null || v === "") return "valeur prévue"; if (d && d.options) { const o = d.options.find((x) => String(x[0]) === String(v)); if (o) return o[1]; } return String(v).replace(".", ",") + (d && d.unit ? " " + d.unit : ""); };
    const L = [];
    new Set(Object.keys(a || {}).concat(Object.keys(b || {}))).forEach((k) => {
      if (k === "nouveau" || JSON.stringify((a || {})[k]) === JSON.stringify((b || {})[k])) return;
      if (k === "wifi") { const w = window.WIFI ? WIFI.choisi(b || {}) : null; L.push("Wi-Fi de la box : " + (w ? w.lieu : "à taper dans Arduino IDE")); return; }
      if (/^(appli|sujet|ip|ipbox)$/.test(k)) { const d0 = K.params.find((x) => x.id === k); L.push((d0 ? d0.label : k) + " : changé"); return; }   // jamais la valeur d'un secret
      const d = K.params.find((x) => x.id === k); L.push((d ? d.label : k) + " : " + val(d, (a || {})[k]) + " → " + val(d, (b || {})[k]));
    });
    return L.slice(0, 3).join(" ; ") + (L.length > 3 ? " ; …" : "");
  }
  function evolutionAjoute(p, e) { p.evol = (p.evol || []).concat([Object.assign({ t: Date.now(), v: APP_VERSION }, e)]).slice(-80); }
  function projetMaj(p, params) {
    const L = store.get("ac_projets", []), i = L.findIndex((q) => q.uid === p.uid); if (i < 0) return;
    const diff = reglagesDiff(p.id, p.params || {}, params);
    p.params = params;
    if (window.KIT && KIT.KITS[p.id] && / \([^()]*\)$/.test(String(p.titre || ""))) { try { p.titre = String(p.titre).replace(/ \([^()]*\)$/, "") + " (" + nivNom(KIT.calc(p.id, params)) + ")"; } catch (er) { /* montage disparu */ } }
    if (diff) evolutionAjoute(p, { quoi: "Réglages : " + diff });
    L[i] = p; store.set("ac_projets", L); if (S.projet && S.projet.uid === p.uid) S.projet = p;
  }
  // programme sorti de l'appli depuis un projet : noté dans l'historique (et rangé dans le dossier du projet sur le PC, s'il est relié)
  window.projetEvolution = (uid, quoi, code, kit) => {
    const L = store.get("ac_projets", []), i = L.findIndex((q) => q.uid === uid); if (i < 0) return;
    const p = L[i], h = hashCode(code), der = (p.evol || []).filter((x) => x.h).slice(-1)[0];
    evolutionAjoute(p, { quoi: (quoi === "ino" ? "Programme téléchargé (.ino)" : "Programme copié") + (der && der.h === h ? " (le même que la fois d'avant)" : der ? " (nouvelle version)" : ""), h });
    L[i] = p; store.set("ac_projets", L); if (S.projet && S.projet.uid === uid) S.projet = p;
    if (window.DOSSIER) DOSSIER.auto(p, kit);
  };
  const hashCode = (c) => { let h = 2166136261; const t = String(c || ""); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  // ---------- dossier du projet sur l'ordinateur (9.41, dossier.js) ----------
  // le même nom de dossier pour deux projets au même titre : on les distingue par leur date
  // dossier d'un projet : son nom court (sans le niveau, qui peut changer) ; deux projets du même montage : la date les distingue
  function nomCourtProjet(p) { return (p && p.nom ? String(p.nom).trim() : String((p && (p.titre || p.id)) || "Projet").split(" (")[0].split(" : ")[0].trim()) || "Projet"; }
  const nomProjetDossier = (p) => { if (p && p.dossierN) return p.dossierN; if (!window.DOSSIER) return nomCourtProjet(p); const t = DOSSIER.nomDossier(nomCourtProjet(p)), n = store.get("ac_projets", []).filter((q) => q.uid !== p.uid && DOSSIER.nomDossier(nomCourtProjet(q)) === t && (q.uid || 0) < (p.uid || 0)).length; return n ? DOSSIER.nomDossier(t + " - " + String(p.date || p.uid).replace(/\//g, "-")) : t; };
  const txt = (h) => String(h || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|li|div|h\d)>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
  function dossierFichiers(p, kit) {
    const e = elecProjet(p, kit), w = wifiDe(kit), base = p.dossierB || DOSSIER.nomCroquis(nomCourtProjet(p)), d2 = (n) => String(n).padStart(2, "0"), q = new Date();
    const stamp = q.getFullYear() + "_" + d2(q.getMonth() + 1) + "_" + d2(q.getDate()) + "_" + d2(q.getHours()) + "h" + d2(q.getMinutes()) + "_" + d2(q.getSeconds()), vn = base + "_" + stamp;
    const ad = adaptActive(p), code1 = ad ? progAdapte(ad, kit) : e.code;   // version adaptée par l'IA : c'est elle qui part dans le dossier
    const F = [[base + "/" + base + ".ino", codeSortie(code1, kit)]];
    if (e.code2) F.push([base + "_2/" + base + "_2.ino", codeSortie(e.code2, kit)]);
    F.push(["versions/" + vn + "/" + vn + ".ino", codeSortie(code1, kit), { version: true }]);
    const K = kit.K, val = (d, v) => { if (d && d.options) { const o = d.options.find((x) => String(x[0]) === String(v)); if (o) return o[1]; } return String(v).replace(".", ",") + (d && d.unit ? " " + d.unit : ""); };
    const regs = Object.keys(p.params || {}).filter((k) => !/^(nouveau|appli|wifi)$/.test(k)).map((k) => { const d = K.params.find((x) => x.id === k); return d ? "  - " + d.label + " : " + val(d, p.params[k]) : ""; }).filter(Boolean);
    const R = kit.B.reseau || {}, adr = kit.B.nomReseau && !kit.B.dort ? "http://" + kit.B.nomReseau + ".local" + (R.fixe ? " ou http://" + R.ip : "") : "";
    const lis = [nomProjet(p) + (p.nom ? " (d'après « " + p.titre + " »)" : ""), "Projet Atelier Créateur (montage électronique), dossier mis à jour le " + q.toLocaleString("fr-FR") + " (appli v" + APP_VERSION + ").", "",
      ad ? "Programme : version ADAPTÉE par l'IA le " + new Date(ad.t).toLocaleDateString("fr-FR") + " (« " + String(ad.demande || "").slice(0, 120) + " »), non vérifiée : « Vérifier » dans Arduino IDE avant de téléverser." : "",
      "Programme actuel : dossier « " + base + " » (dans Arduino IDE : Fichier › Ouvrir…, puis " + base + ".ino)." + (e.code2 ? " Deuxième carte : dossier « " + base + "_2 »." : ""),
      "Versions successives du programme : dossier « versions » (une par programme différent copié depuis le projet).",
      window.WIFI && WIFI.aWifi(e.code) ? (w ? "Wi-Fi : « " + w.lieu + " » (" + w.ssid + "). Son mot de passe est écrit dans les programmes de ce dossier : ne partage pas ce dossier tel quel." : "Wi-Fi : à taper en haut du programme, dans Arduino IDE.") : "",
      adr ? "Page de l'appareil (chez toi, sur ton Wi-Fi) : " + adr + " (ou l'adresse en chiffres, dans « Mes appareils »)." : "", "",
      regs.length ? "Réglages choisis :\n" + regs.join("\n") : "Réglages : ceux prévus par l'appli.", "",
      "Historique :", ...(p.evol || []).map((x) => "  " + new Date(x.t).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) + " · " + x.quoi + (x.v ? " (v" + x.v + ")" : "")), (p.evol || []).length ? "" : "  (rien encore)", "",
      "Autres fichiers : fiche.html (la fiche du projet, à ouvrir dans un navigateur), liste_de_courses.csv (Excel), cablage_pas_a_pas.txt."].filter((x, i, a) => x !== "" || a[i - 1] !== "");
    F.push(["LISEZ-MOI.txt", "\ufeff" + lis.join("\r\n")]);
    const fiche = document.getElementById("fiche"); if (fiche && S.projet && S.projet.uid === p.uid) F.push(["fiche.html", docShell(nomProjet(p), htmlSansSecrets(enteteNom(p) + fiche.innerHTML))]);
    const c = (v) => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
    F.push(["liste_de_courses.csv", "\ufeff" + ["Quantité;Article;Prix unitaire (€);Référence;Où"].concat((kit.bom || []).map((x) => [x[1], x[0], String(x[2] || "").replace(".", ","), x[3], x[4]].map(c).join(";"))).join("\r\n")]);
    try { const G2 = window.CABLAGE && CABLAGE.guide(kit.B, KIT.LIB); if (G2 && G2.ok) F.push(["cablage_pas_a_pas.txt", "\ufeff" + [nomProjet(p) + " : câblage pas à pas sur la plaque d'essai", ""].concat(G2.etapes.map((x) => x.n + ". " + txt(x.titre) + "\r\n" + txt(x.html) + (x.pq ? "\r\n   Pourquoi : " + txt(x.pq) : "") + "\r\n")).join("\r\n")]); } catch (er) { /* pas de câblage pour ce montage */ }
    return F;
  }
  async function dossierRanger(p, kit, o) {
    o = o || {}; const M = $("#dosMsg") || $("#msg");
    if (!window.DOSSIER || !window.XLSX) return;
    const ad = adaptActive(p), F = dossierFichiers(p, kit), sous = nomProjetDossier(p), h = hashCode(ad ? progAdapte(ad, kit) : kit.code);
    if (!DOSSIER.api()) {   // téléphone, Firefox… : le dossier en zip
      if (o.auto) return;
      const z = XLSX.zip(F.filter((f) => !(f[2] && f[2].version)).map((f) => [sous + "/" + f[0], f[1]]));
      await dlBin(DOSSIER.nomCroquis(sous) + "_" + new Date().toISOString().slice(0, 10) + ".zip", z, "application/zip", M); return;
    }
    let rac = null;
    try { rac = await DOSSIER.racine({ demander: !o.auto, choisir: !!o.choisir }); }
    catch (er) { if (M && er && er.name !== "AbortError") M.textContent = "Dossier impossible : " + (er.message || er); return; }
    if (!rac) { if (o.auto && await DOSSIER.nomRacine()) toast("Programme noté dans l'historique. Pour le ranger aussi dans le dossier du projet : bouton 📁 en bas de la page.", 5000); return; }
    const nouvelle = p.dossierH !== h;
    try { await DOSSIER.ranger(rac, sous, F.filter((f) => !(f[2] && f[2].version) || nouvelle)); }
    catch (er) { if (M) M.textContent = "Écriture impossible dans le dossier : " + (er.message || er); return; }
    const L = store.get("ac_projets", []), i = L.findIndex((x) => x.uid === p.uid);
    if (i >= 0) { L[i].dossierH = h; L[i].dossierT = Date.now(); store.set("ac_projets", L); if (S.projet && S.projet.uid === p.uid) Object.assign(S.projet, { dossierH: h, dossierT: L[i].dossierT }); }
    p.dossierH = h;
    toast("📁 Rangé dans « " + rac.name + " › " + sous + " »" + (nouvelle ? " (nouvelle version du programme)" : ""), 4500);
    if (M) M.textContent = "📁 Dossier à jour : « " + rac.name + " › " + sous + " »" + (nouvelle ? ", avec la nouvelle version du programme dans « versions »." : ".");
    dossierInfo(p, kit);
  }
  if (window.DOSSIER) DOSSIER.auto = (p, kit) => dossierRanger(p, kit, { auto: true });
  function dossierInfo(p, kit) {
    const i = $("#dosInfo"); if (!i || !window.DOSSIER) return;
    if (!DOSSIER.api()) { i.textContent = "Le bouton 📁 télécharge le dossier de ce projet en zip : programme prêt à ouvrir dans Arduino IDE, fiche, liste de courses, câblage, historique."; return; }
    DOSSIER.nomRacine().then((n) => { const j = $("#dosInfo"); if (!j) return;
      j.innerHTML = n ? `📁 Dossier relié : « ${esc(n)} › ${esc(nomProjetDossier(p))} »${p.dossierT ? ` (mis à jour le ${esc(new Date(p.dossierT).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }))})` : ""}. Chaque programme copié depuis ce projet y est rangé, chaque nouvelle version dans « versions ». <a href="#" id="dosChg">Changer de dossier</a>`
        : "Le bouton 📁 crée sur ton ordinateur un dossier pour ce projet : programme prêt à ouvrir dans Arduino IDE, versions successives, fiche, liste de courses, câblage pas à pas et historique. Tu choisis l'endroit une seule fois (par exemple Documents).";
      const c = $("#dosChg"); if (c) c.onclick = (ev) => { ev.preventDefault(); dossierRanger(p, kit, { choisir: true }); }; });
  }
  function bindDossier(p, kit) {
    const b = $("#dosP"); if (!b || !window.DOSSIER) return;
    if (!DOSSIER.api()) b.textContent = "📁 Dossier du projet (zip)";
    b.onclick = () => dossierRanger(p, kit, {});
    dossierInfo(p, kit);
  }
  function historiqueHTML(p) {
    const E = (p.evol || []).slice().reverse();
    return `<details class="panel noprint" id="histP"><summary><b>🕘 Historique du projet</b> <span class="muted">(${E.length ? E.length + " évolution" + (E.length > 1 ? "s" : "") : "rien encore"})</span></summary>${E.length ? `<ul class="hist">${E.map((x) => `<li><span class="muted">${esc(new Date(x.t).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }))}</span> · ${esc(x.quoi)}${x.v ? ` <span class="muted">(v${esc(x.v)})</span>` : ""}</li>`).join("")}</ul>` : `<p class="muted">Chaque réglage changé ici et chaque programme copié ou téléchargé depuis ce projet sera noté ici, avec sa date.</p>`}</details>`;
  }
  function renderProjets() {
    if (S.persoEdit) return renderPersoEdit();
    const list = store.get("ac_projets", []);
    if (S.projet) {
      const p = S.projet;
      let body;
      if (p.type === "elec" && window.KIT && KIT.KITS[p.id] && (KIT.CONNECTES || []).includes(p.id) && !(p.params || {}).appli) {   // projet enregistré avant la 9.39 : nom secret pour « Mes appareils »
        const k0 = store.get("ac_kits", {})[p.id] || {}; p.params = Object.assign({}, p.params || {}, { appli: k0.appli || KIT.auHasard(p.id.replace(/^e_/, "").replace(/[^a-z0-9]/gi, "").slice(0, 20)) });
        const l0 = store.get("ac_projets", []), j0 = l0.findIndex((q) => q.uid === p.uid); if (j0 >= 0) { l0[j0] = p; store.set("ac_projets", l0); } }
      const ELp = p.type === "elec" && window.KIT && KIT.KITS[p.id] ? KIT.calc(p.id, p.params || {}) : null;
      if (p.type === "ia") body = resultHTML(p.result) + adapteFicheHTML(p);
      else if (p.type === "elec") body = ELp ? `<h2>${esc(p.titre)}</h2><p class="muted noprint">✏️ Ce projet garde ses propres réglages : change-les ici, ils sont enregistrés dans le projet (programme, liste de courses et câblage suivent). Chaque changement et chaque programme copié est noté dans son historique, en bas de page.</p>` + adaptationHTML(p, ELp) + coursesElecHTML({ titre: p.titre.split(" (")[0] }, ELp) + KIT.html(p.id, ELp).replace("<!--CABPAS-->", cablageHTML({ id: p.id }, ELp)) + (adaptActive(p) ? `<p class="lim noprint">Ci-dessous : le programme d'ORIGINE, sans l'adaptation. Le programme adapté est en haut de la page.</p>` : "") + programmeHTML(elecProjet(p, ELp), ELp, true) + adapteHTML(p) + historiqueHTML(p) : `<p>Ce montage n'existe plus dans cette version.</p>`;
      else if (p.type === "tour2" && T2 && T2.IT.some((x) => x.id === p.id)) { const r = T2.calc(p.id, p.params), a = MA && MA.load(); body = tour2Fiche(r, T2.check(r, a && a.tour), a && a.tour); }
      else if ((p.src === "pal" ? PAL.GEN : COM.GEN)[p.id]) { const r = p.src === "pal" ? PAL.calc(p.id, p.params) : COM.calc(p.id, p.params); body = ficheCatalogue(r); }
      else body = `<p>Ce modèle n'existe plus dans cette version.</p>`;
      $app.innerHTML = `<button class="back">← Mes projets</button>${nomPanelHTML(p)}<div class="panel" id="fiche">${body}</div><div class="btns"><button class="btn" id="modeAtP">Mode atelier</button>${p.type === "elec" && ELp ? `<button class="btn" id="dosP">📁 Dossier du projet sur l'ordinateur</button>` : ""}${p.type !== "ia" && !(p.type === "elec" && ELp) ? `<button class="btn" id="mod">${p.type === "elec" ? "Modifier les réglages" : "Modifier les cotes"}</button>` : ""}<button class="btn sec" id="pdf">PDF</button><button class="btn sec" id="exp">Exporter HTML</button><button class="btn sec" id="shareP">Partager ce projet (fichier)</button>${p.type === "ia" ? `<button class="btn sec" id="editP">Modifier le contenu</button>` : ""}</div>${p.type === "elec" && ELp ? `<p id="dosInfo" class="muted noprint" style="font-size:13.5px;margin:4px 0"></p><p id="dosMsg" class="noprint" style="margin:4px 0"></p>` : ""}<div id="msg" class="muted"></div>`;
      $app.insertAdjacentHTML("afterbegin", suiviHTML(p)); bindSuivi(p, list); bindNomProjet(p);
      if (p.type === "elec" && ELp) { KIT.bind($app, p.id, storeProjet(p), () => { const y = window.scrollY; render(); window.scrollTo(0, y); }); bindProgramme(elecProjet(p, ELp), ELp); bindCablage({ id: p.id }); bindClasseur(); bindDossier(p, ELp); bindAdapte(p, ELp); }
      if (p.type === "ia") bindAdapteFiche(p);
      if ($("#shareP")) $("#shareP").onclick = () => { const q = projetPourPartage(p); dlFile(nomCourtProjet(q).replace(/[^\wÀ-ÿ]+/g, "_") + ".atelier.json", JSON.stringify({ format: "atelier-createur-projet", version: 2, projet: q }), "application/json", $("#msg"));
        toast("Fichier du projet prêt : sans ton Wi-Fi, ton nom secret ni ton sujet d'alertes, sans tes photos ni tes notes.", 4500); };
      $("#modeAtP").onclick = () => { let sec = []; if (p.type === "ia") { const rr = p.result || {}; sec = [{ t: "Liste de courses", items: (rr.courses || []).map((x) => `${x.article} — ${x.quantite || ""}`) }, { t: "Pièces à débiter", items: (rr.debit || []).map((d) => `${d.qte} × ${d.piece} : ${d.longueur} × ${d.largeur} × ${d.epaisseur} mm (${d.materiau || ""})`) }, { t: "Fabrication pas à pas", items: (rr.etapes || []).map((e) => typeof e === "string" ? e : (e.titre ? e.titre + " : " : "") + (e.detail || e.texte || "")) }]; }
        else if (p.type === "elec" && ELp) sec = [{ t: "Liste de courses", items: besoinsElec(ELp).map((x) => fq(x.n, x.u) + " × " + x.nom + (x.ref ? " — " + x.ref : "")) }, { t: "Montage", items: ELp.B.montage || [] }, { t: "Essais", items: (ELp.B.essais || []).map((x) => x[0] + " → " + x[1]) }];
        else if (p.type === "tour2") { const r = T2.calc(p.id, p.params), it = r.it; sec = [{ t: "Ébauche", items: [r.eb.txt] }, { t: "Étapes", items: GEN_T[it.type].concat(it.etapes ? it.etapes(r.p) : []) }]; }
        else { const r = p.src === "pal" ? PAL.calc(p.id, p.params) : COM.calc(p.id, p.params); r.g = r.g || (p.src === "pal" ? PAL.GEN[p.id] : COM.GEN[p.id]); sec = sectionsCatalogue(r); }
        modeAtelier(nomProjet(p), sec.filter((x) => x.items.length), "projet:" + p.uid); };
      $(".back").onclick = () => { S.projet = null; render(); };
      if ($("#editP")) $("#editP").onclick = () => { S.persoEdit = { uid: p.uid, result: JSON.parse(JSON.stringify(p.result || {})) }; S.projet = null; render(); window.scrollTo(0, 0); };
      $("#pdf").onclick = () => PDFX.exportPDF(nomProjet(p) + (p.nom ? " (d'après " + p.titre + ")" : ""), $("#fiche"), $("#msg"));
      $("#exp").onclick = () => exporter(nomProjet(p), enteteNom(p) + $("#fiche").innerHTML, $("#msg"));
      if ($("#mod") && p.type === "elec") $("#mod").onclick = () => { const all = store.get("ac_kits", {}); all[p.id] = Object.assign({}, p.params || {}); store.set("ac_kits", all); S.view = "catalogue"; S.sel = CAT.find((c) => c.src === "elec" && c.id === p.id); S.params = {}; S.projet = null; render(); window.scrollTo(0, 0); };
      else if ($("#mod")) $("#mod").onclick = () => { S.view = "catalogue"; S.sel = CAT.find((c) => c.src === p.src && c.id === p.id); S.params = Object.assign({}, p.params); S.projet = null; render(); };
      return;
    }
    let h = `<h2>Mes projets</h2>` + (window.PLANNING ? planningsHTML() : "") + (store.get("ac_minuteurs", []).length ? `<div class="panel">${minuteursHTML()}</div>` : "");
    if (list.filter((p) => p.type === "catalogue" && p.src === "com").length > 1) h += `<div class="panel noprint"><b>Plusieurs projets en même temps ?</b> Coche-les, puis « Liste de courses combinée » : les pièces de tous les projets sont regroupées dans un seul plan de découpe (moins de chutes, moins d'achats).<div class="btns"><button class="btn" id="comb">Liste de courses combinée</button></div><div id="combout"></div></div>`;
    h += `<div class="btns noprint"><button class="btn" id="newP">+ Nouveau projet personnel</button><button class="btn sec" id="impP">Importer un projet (fichier .atelier.json)</button><button class="btn sec" id="mur">Mon mur de réalisations</button><button class="btn sec" id="goDon">Sauvegarder / transférer vers un autre appareil</button><input type="file" id="impF" accept=".json,application/json" hidden></div><div id="impMsg" class="muted"></div>`;
    if (!list.length) h += `<p class="muted">Aucun projet enregistré. Depuis une fiche, touche « Enregistrer dans mes projets ».</p>`;
    const FP = store.get("ac_filtres_proj", {}), vue = trie(list.map((p, i) => ({ p, i, n: noteProjet(p) })), FP.tri, (x) => x.n).filter((x) => garde(x.n, FP));
    if (list.length > 1) h += filtresHTML("p", FP, "Ordre : les plus récents d'abord") + (vue.length < list.length ? `<p class="muted" style="margin:2px 0">${vue.length} projet(s) sur ${list.length} avec ces filtres.</p>` : "");
    vue.forEach(({ p, i, n }) => { h += `<div class="proj">${p.type === "catalogue" && p.src === "com" ? `<input type="checkbox" data-cb="${i}" style="width:22px;height:22px;align-self:center">` : ""}<img src="${esc(p.thumb || "")}" alt="" onerror="this.style.visibility='hidden'"><div data-o="${i}"><b>${esc(nomProjet(p))}</b>${p.statut ? ` <span class="tag">${esc((STATUTS.find((x) => x[0] === p.statut) || ["", ""])[1])}</span>` : ""}${(p.photos || []).length ? ` <span class="muted">· ${(p.photos || []).length} photo(s)</span>` : ""}<br><span class="muted">${esc(p.date)} · ${p.type === "ia" ? (p.result && p.result.perso ? "Projet personnel" : "Créé par photo/idée") : p.type === "elec" ? "Montage électronique" : p.type === "tour2" ? "Tournage" : "Catalogue"}${p.nom ? " · d'après « " + esc(nomCourtProjet({ titre: p.titre })) + " »" : ""}${p.partage ? " · 📥 reçu" + (p.partage.de ? " de " + esc(p.partage.de) : "") : ""}</span>${noteHTML(n)}</div><button class="btn sec" data-d="${i}">✕</button></div>`; });
    $app.innerHTML = h;
    $("#newP").onclick = () => { S.persoEdit = { uid: null, result: { perso: true, titre: "", cat: "Meuble" } }; render(); window.scrollTo(0, 0); };
    ["fac", "bud", "tri"].forEach((k) => { const x = $("#p" + k); if (x) x.onchange = (e) => { store.set("ac_filtres_proj", Object.assign(store.get("ac_filtres_proj", {}), { [k]: e.target.value })); const y = window.scrollY; renderProjets(); window.scrollTo(0, y); }; });
    $("#impP").onclick = () => $("#impF").click();
    $("#mur").onclick = () => murRealisations();
    $("#goDon").onclick = () => goHome(null, "donnees");
    $("#impF").onchange = async () => { const f = $("#impF").files[0]; if (!f) return; try { const o = JSON.parse(await f.text()); const ps = o.format === "atelier-createur-projet" ? [o.projet] : o.format === "atelier-createur-sauvegarde" ? o.projets || [] : []; if (!ps.length) throw new Error("fichier non reconnu"); const aMoi = o.format === "atelier-createur-sauvegarde", L = store.get("ac_projets", []); ps.forEach((q, i) => { q = aMoi ? q : projetRecu(q); q.uid = Date.now() + i; L.unshift(q); }); if (!store.set("ac_projets", L)) throw new Error("mémoire pleine"); renderProjets(); $("#impMsg").textContent = ps.length + " projet(s) importé(s)." + (aMoi ? "" : " Un montage connecté reçoit ses propres noms secrets : ceux de l'auteur ne sont jamais dans le fichier."); } catch (e) { $("#impMsg").textContent = "Import impossible : " + e.message; } };
    document.querySelectorAll("[data-pld]").forEach((b) => b.onclick = () => { const L = store.get("ac_planning", []); L.splice(Number(b.dataset.pld), 1); store.set("ac_planning", L); renderProjets(); });
    document.querySelectorAll("[data-o]").forEach((d) => d.onclick = () => { S.projet = list[Number(d.dataset.o)]; render(); });
    document.querySelectorAll("[data-d]").forEach((d) => d.onclick = () => { list.splice(Number(d.dataset.d), 1); store.set("ac_projets", list); render(); });
    document.querySelectorAll("[data-tmdel]").forEach((bt) => bt.onclick = () => { const L = store.get("ac_minuteurs", []), m = L.splice(Number(bt.dataset.tmdel), 1)[0]; store.set("ac_minuteurs", L); if (m) annulNotif(m.nid); render(); });
    if ($("#comb")) $("#comb").onclick = () => { const ids = [...document.querySelectorAll("[data-cb]")].filter((c) => c.checked).map((c) => list[Number(c.dataset.cb)]); if (ids.length < 2) { $("#combout").innerHTML = `<p class="muted">Coche au moins 2 projets du catalogue.</p>`; return; } $("#combout").innerHTML = combineHTML(ids); $("#combpdf").onclick = () => PDFX.exportPDF("Liste de courses combinée", $("#combout"), $("#combmsg")); };
  }
  // ---------- mode atelier : étapes en grand, cases à cocher mémorisées, écran maintenu allumé ----------
  // liste de courses par rayon (stock déduit si l'utilisateur en a un)
  function coursesSections(r) {
    const g = r.g, groupes = new Map(), add = (ray, t) => { ray = (ray || "Divers").replace(/\s*\(.*\)$/, ""); if (!groupes.has(ray)) groupes.set(ray, []); groupes.get(ray).push(t); };
    let ach = r.achats || [], note = null;
    try { if (window.STOCK && inv().length && r.parts && r.parts.length) { const ev = STOCK.evaluate(Object.assign({}, r, r.cp ? { src: "pal" } : {}), inv()); if (ev.cov > 0) { note = `${Math.round(ev.cov * 100)} % du bois / métal vient de ton stock (${ev.used.map((u) => u[0] + " × " + u[1]).join(", ")}) : déjà déduit.`; ach = ev.buy.map((b) => [b[0], b[1], b[2] || (COM.ST && Object.values(COM.ST).find((st) => st.label === b[0]) || {}).rayon]); } } } catch (e) { /* stock indisponible */ }
    ach.forEach((a) => add(a[2], `${a[0]} — ${a[1]}`));
    (g.autresFourn ? g.autresFourn(r.p) : []).forEach((x) => add("Autres fournitures", `${x[0]} — ${x[1]}`));
    (r.quinc || []).forEach((x) => add("Quincaillerie", `${x[0]} — ${x[1]}`));
    { const f = finitionQ(r); if (f.S > 0.05) f.courses.forEach((x) => add("Peinture et finitions", `${x[0]} — ${x[1]}`)); }
    const out = [...groupes].map(([t, items]) => ({ t: "Courses · " + t, items }));
    if (note && out.length) out[0].items.unshift("✓ " + note);
    return out;
  }
  // ordre de découpe : barres (refente puis tronçonnage) et panneaux (bandes puis pièces)
  function coupeSections(r) {
    const ST = COM.ST || {}, out = []; let Wst = 0; const agg = (items) => { const m = new Map(); items.forEach((it) => { const k = it.nom + " " + it.L + (it.l ? " × " + it.l : "") + (it.l && Wst && it.l < Wst - 3 ? " (à déligner)" : ""); m.set(k, (m.get(k) || 0) + 1); }); return [...m].map(([k, n]) => (n > 1 ? n + " × " : "") + k + " mm").join(", "); };
    Object.keys(r.p1 || {}).forEach((k) => { const st = ST[k] || { label: k }, L = r.p1[k]; if (!L.length || st.palette) return; const items = []; Wst = st.sec ? Math.max(...st.sec) : 0;
      L.forEach((bar, i) => { const segs = bar.segs || []; segs.forEach((sg) => { const lanes = sg.lanes || []; const pre = `Barre ${i + 1}/${L.length}${segs.length > 1 ? " (tronçon de " + sg.len + " mm)" : ""} : `;
        if (lanes.length > 1) items.push(pre + `refendre en ${lanes.length} lames (${lanes.map((ln) => (ln.items[0] || {}).l).join(" / ")} mm), puis ` + lanes.map((ln) => agg(ln.items)).join(" | "));
        else items.push(pre + "couper " + agg((lanes[0] || { items: bar.items || [] }).items)); }); if (!segs.length) items.push(`Barre ${i + 1}/${L.length} : couper ` + agg(bar.items || [])); });
      out.push({ t: "Découpe · " + st.label, items }); });
    Object.keys(r.pp || {}).forEach((k) => { const st = ST[k] || { label: k }; (r.pp[k].sheets || []).forEach((sh, i) => { const items = [];
      (sh.rows || []).forEach((row, j) => { const its = sh.items.filter((it) => it.y >= row.y - 1 && it.y < row.y + row.h - 1); items.push(`Bande ${j + 1} : refendre à ${row.h} mm, puis couper ` + its.map((it) => `${it.nom} ${it.w} × ${it.h}`).join(", ")); });
      if (!items.length) sh.items.forEach((it) => items.push(`${it.nom} ${it.w} × ${it.h} mm`));
      out.push({ t: `Découpe · ${st.label} — panneau ${i + 1}/${r.pp[k].sheets.length}`, items }); }); });
    if (out.length) out[0].items.unshift("Toujours mesurer depuis la même rive, compter le trait de scie (3 mm), couper les plus grandes pièces d'abord.");
    return out;
  }
  function sectionsCatalogue(r) {
    const g = r.g, out = coursesSections(r);
    if (MA && MA.SECU) { try { const bs = MA.besoins(r), SE = MA.SECU, at = MA.load(), it = [...new Set(bs.filter((b) => !b.opt).map((b) => (at && b.ids.find((i) => at.have.includes(i) && SE[i])) || b.ids.find((i) => SE[i])).filter(Boolean))].map((i) => (MA.M[i] ? MA.M[i].nom : i) + " : " + SE[i].slice(0, 2).join(" ")); if (it.length) out.unshift({ t: "Sécurité (à relire avant de commencer)", items: it }); } catch (e) { /* rien */ } }
    { const a = assemblagesInfo(r); if (a) out.push({ t: "Outils à préparer", items: a.outils }, { t: "Assemblages", items: a.rows.map((x) => x[0] + " : " + x[1]) }); }
    out.push(...coupeSections(r));
    if (r.parts && r.parts.length) out.push({ t: "Pièces à débiter", items: r.parts.map((p) => `${p.q} × ${p.nom} : ${p.L} × ${p.l} × ${p.e} mm`) });
    out.push({ t: "Fabrication pas à pas", items: r.etapes || (typeof g.etapes === "function" ? g.etapes(r.p) : g.etapes) || [] });
    if (r.cp && !(r.parts || []).length && r.cp.bins) out.splice(0, 0, { t: "Planches de palette à préparer", items: [`${r.cp.palettes || "?"} palette(s) à démonter`] });
    return out;
  }
  let wakeLock = null;
  // minuteurs : durées détectées dans les étapes (« 24 h », « 30 min », « 2 à 3 jours »…)
  function dureeBtn(t, titre) { const m = String(t).match(/(\d+(?:[,.]\d+)?)\s*(?:à\s*\d+\s*)?(h\b|heures?|min\b|minutes?|jours?|semaines?)/i); if (!m) return ""; const v = Number(m[1].replace(",", ".")), u = m[2].toLowerCase(), mn = u.startsWith("min") ? v : u.startsWith("h") ? v * 60 : u.startsWith("j") ? v * 1440 : v * 10080; if (!(mn >= 1 && mn <= 60 * 24 * 60)) return ""; return ` <button class="btn sec" style="padding:2px 10px;font-size:14px" data-tm="${mn}" data-tl="${esc(titre + " — " + m[0])}">⏱ ${esc(m[0])}</button>`; }
  const LNot = () => { const Cap = window.Capacitor; return Cap && Cap.isNativePlatform && Cap.isNativePlatform() && Cap.Plugins && Cap.Plugins.LocalNotifications; };
  async function planifNotif(id, fin, label) { const LN = LNot(); if (!LN) return; try { const pm = await LN.checkPermissions(); if (pm.display !== "granted") await LN.requestPermissions(); await LN.schedule({ notifications: [{ id, title: "Atelier Créateur", body: label + " : terminé", schedule: { at: new Date(fin), allowWhileIdle: true } }] }); } catch (e) {} }
  async function annulNotif(id) { const LN = LNot(); if (!LN || id == null) return; try { await LN.cancel({ notifications: [{ id }] }); } catch (e) {} }
  function minuteursHTML() { const L = store.get("ac_minuteurs", []); if (!L.length) return ""; return `<h3>Minuteurs</h3>` + L.map((m, i) => { const r = m.fin - Date.now(), txt = r <= 0 ? "<b>Terminé !</b>" : r < 3600000 ? Math.ceil(r / 60000) + " min" : r < 172800000 ? (() => { const m2 = Math.ceil(r / 60000); return Math.floor(m2 / 60) + " h " + String(m2 % 60).padStart(2, "0") + " min"; })() : Math.round(r / 86400000) + " jours"; return `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #eee"><span>${esc(m.label)} : ${txt}<br><span class="muted">fin ${new Date(m.fin).toLocaleString("fr-FR", { weekday: "short", hour: "2-digit", minute: "2-digit" })}</span></span><button class="btn sec" data-tmdel="${i}">×</button></div>`; }).join(""); }
  setInterval(() => { const L = store.get("ac_minuteurs", []); let ch = false; L.forEach((m) => { if (!m.ok && m.fin <= Date.now()) { m.ok = true; ch = true; try { if (window.Notification && Notification.permission === "granted") new Notification("Atelier Créateur", { body: m.label + " : terminé" }); } catch (e) {} const b = document.getElementById("mat_msg"); if (b) b.textContent = "⏱ " + m.label + " : terminé !"; } }); if (ch) store.set("ac_minuteurs", L); }, 30000);
  async function modeAtelier(titre, sections, key) {
    const st = store.get("ac_atelier_coches", {}), done = new Set(st[key] || []);
    const all = sections.reduce((a, s) => a + s.items.length, 0);
    let fs = store.get("ac_mat_fs", 15); const ouv = {};
    const html = () => `<div id="matl_ov" data-ov="1" style="position:fixed;inset:0;background:#fffdf8;z-index:999;overflow:auto;padding:0 12px 80px;font-size:${fs}px;line-height:1.4">
      <div style="position:sticky;top:0;background:#fffdf8;padding:10px 0 6px;border-bottom:1px solid #e2d5c0;z-index:2"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><b style="font-size:${fs + 2}px;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(titre)}</b><button class="btn sec" id="mat_fm" style="padding:4px 10px">A−</button><button class="btn sec" id="mat_fp" style="padding:4px 10px">A+</button><button class="btn" id="mat_close" style="padding:6px 12px">Fermer</button></div>
      <div class="cov" style="margin:6px 0 2px"><i style="width:${all ? Math.round(done.size / all * 100) : 0}%"></i></div><div class="muted" style="font-size:13px">${done.size} / ${all} fait(s) · écran toujours allumé · coches gardées</div></div>
      ${sections.map((s, si) => { const ids = s.items.map((_, ii) => si + "." + ii), nd = ids.filter((x) => done.has(x)).length, fini = nd === ids.length && ids.length > 0, open = ouv[si] != null ? ouv[si] : !fini;
        return `<details data-sec="${si}" ${open ? "open" : ""} style="border-bottom:1px solid #e2d5c0"><summary style="padding:10px 0;font-weight:bold;color:#5a3a1a;font-size:${fs + 1}px">${esc(s.t)} <span class="muted" style="font-weight:normal;font-size:13px">${nd}/${ids.length}${fini ? " ✓" : ""}</span></summary>${s.items.map((it, ii) => { const id = si + "." + ii, ok = done.has(id); return `<label style="display:flex;gap:10px;align-items:flex-start;padding:7px 2px;border-top:1px solid #f0ebe3;${ok ? "opacity:.45;text-decoration:line-through" : ""}"><input type="checkbox" data-mt="${id}" ${ok ? "checked" : ""} style="width:22px;height:22px;flex:none;margin-top:1px"><span>${si === sections.length - 1 && /pas|Étapes/.test(s.t) ? `<b>${ii + 1}.</b> ` : ""}${esc(it)}${dureeBtn(it, titre)}</span></label>`; }).join("")}</details>`; }).join("")}
      ${minuteursHTML()}
      <div class="btns"><button class="btn sec" id="mat_share">Partager / copier la liste de courses</button><button class="btn sec" id="mat_reset">Tout décocher</button></div><div id="mat_msg" class="muted"></div></div>`;
    const fermer = () => { const o = $("#matl_ov"); if (o) o.remove(); try { if (wakeLock) wakeLock.release(); } catch (e) {} wakeLock = null; };
    const show = () => { const old = $("#matl_ov"); if (old) old.remove(); document.body.insertAdjacentHTML("beforeend", html()); const o = $("#matl_ov"); o._close = () => { o._close = null; fermer(); }; bind(); };
    const bind = () => {
      $("#mat_close").onclick = () => ovClose($("#matl_ov"));
      $("#mat_fm").onclick = () => { fs = Math.max(12, fs - 1); store.set("ac_mat_fs", fs); const y = $("#matl_ov").scrollTop; show(); $("#matl_ov").scrollTop = y; };
      $("#mat_fp").onclick = () => { fs = Math.min(24, fs + 1); store.set("ac_mat_fs", fs); const y = $("#matl_ov").scrollTop; show(); $("#matl_ov").scrollTop = y; };
      document.querySelectorAll("#matl_ov details[data-sec]").forEach((d) => d.ontoggle = () => { ouv[d.dataset.sec] = d.open; });
      document.querySelectorAll("[data-mt]").forEach((c) => c.onchange = () => { c.checked ? done.add(c.dataset.mt) : done.delete(c.dataset.mt); st[key] = [...done]; store.set("ac_atelier_coches", st); const y = $("#matl_ov").scrollTop; show(); $("#matl_ov").scrollTop = y; });
      document.querySelectorAll("[data-tm]").forEach((bt) => bt.onclick = (ev) => { ev.preventDefault(); ev.stopPropagation(); const [mn, lab] = [Number(bt.dataset.tm), bt.dataset.tl]; const L = store.get("ac_minuteurs", []), fin = Date.now() + mn * 60000, nid = fin % 2000000000; L.push({ fin, label: lab, nid }); store.set("ac_minuteurs", L); planifNotif(nid, fin, lab); try { if (window.Notification && Notification.permission === "default") Notification.requestPermission(); } catch (e) {} show(); });
      document.querySelectorAll("[data-tmdel]").forEach((bt) => bt.onclick = () => { const L = store.get("ac_minuteurs", []), m = L.splice(Number(bt.dataset.tmdel), 1)[0]; store.set("ac_minuteurs", L); if (m) annulNotif(m.nid); show(); });
      $("#mat_reset").onclick = () => { done.clear(); st[key] = []; store.set("ac_atelier_coches", st); show(); };
      $("#mat_share").onclick = async () => { const cs = sections.filter((s) => /courses|Matériel/i.test(s.t)), ss = cs.length ? cs : [sections[0]], txt = `${titre}\n\n` + ss.map((s0) => `${s0.t} :\n` + s0.items.map((x) => "☐ " + x).join("\n")).join("\n\n"); const Cap = window.Capacitor, SH = Cap && Cap.Plugins && Cap.Plugins.Share;
        try { if (SH && Cap.isNativePlatform && Cap.isNativePlatform()) { await SH.share({ title: titre, text: txt }); return; } if (navigator.share) { await navigator.share({ title: titre, text: txt }); return; } } catch (e) {}
        try { await navigator.clipboard.writeText(txt); $("#mat_msg").textContent = "Liste copiée : colle-la dans un SMS, un mail ou tes notes."; } catch (e) { $("#mat_msg").textContent = "Copie impossible sur cet appareil."; } };
    };
    show(); navPush();
    try { if (navigator.wakeLock) wakeLock = await navigator.wakeLock.request("screen"); } catch (e) {}
  }
  // ---------- suivi de projet : statut, notes, dépenses, photos de la réalisation ----------
  // journal de finition : produit, couches faites, prochaine couche possible, bois utilisable quand
  const FINP = [["huile", "Huile de lin cuite", 3, 24, 7, "Couche très fine, essuyer l'excédent après 20 min ; égrener au grain 240 entre les couches."], ["cire", "Cire d'abeille", 2, 12, 2, "Étaler fin, laisser 1 à 2 h puis lustrer au chiffon de laine."], ["satur", "Saturateur", 2, 12, 2, "Certains se posent « frais sur frais » (2e couche 30 min après) : suivre le pot."], ["lasure", "Lasure", 2, 12, 2, "3 couches sur bois neuf très exposé ; brosser dans le sens du fil."], ["peinture", "Peinture", 2, 12, 3, "Sous-couche si bois tanniques (chêne, châtaignier) ; dure à cœur en 1 semaine."], ["vernis", "Vernis", 3, 12, 3, "Égrener au grain 240 et dépoussiérer entre chaque couche ; dur à cœur en 1 semaine."], ["brou", "Brou de noix", 2, 24, 2, "Teinte seulement : finir par une huile ou une cire."], ["autre", "Autre produit", 2, 24, 2, "Suivre les temps indiqués sur le pot."]];
  const finDef = (p) => { const F = p.fin || []; if (F.length) return F[F.length - 1].k; let ext = false; try { const r0 = p.src === "pal" ? PAL.calc(p.id, p.params) : COM.calc(p.id, p.params), g = COM.GEN[p.id] || (PAL.GEN && PAL.GEN[p.id]) || {}; ext = !!(r0.ext || g.ext); } catch (e) { /* rien */ } return ext ? "satur" : "huile"; };
  function finEtat(p) {
    const k = p.fin_k || finDef(p), P = FINP.find((x) => x[0] === k) || FINP[0], L = (p.fin || []).filter((x) => x.k === k), n = L.length, last = n ? Math.max(...L.map((x) => x.d)) : 0;
    const proch = last ? last + P[3] * 3600e3 : 0, util = last ? last + P[4] * 86400e3 : 0;
    return { k, P, n, last, proch, util, fini: n >= P[2] };
  }
  const fdt = (t) => new Date(t).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  function finitionHTML(p) {
    const E = finEtat(p), F = p.fin || [];
    return `<h4>Journal de finition</h4><div class="sform"><label style="font-size:12.5px">Produit</label><label style="font-size:12.5px">Couches prévues</label><select id="fn_k" style="padding:8px">${FINP.map((x) => `<option value="${x[0]}" ${x[0] === E.k ? "selected" : ""}>${esc(x[1])}</option>`).join("")}</select><input readonly value="${E.P[2]} couche(s), ${E.P[3]} h entre deux"></div>
      <p class="muted">${esc(E.P[5])}</p>
      ${F.length ? `<ul>${F.map((x, i) => `<li><b>${esc(fdt(x.d))}</b> · ${esc((FINP.find((y) => y[0] === x.k) || FINP[7])[1])}, couche ${x.n} <a href="#" data-fndel="${i}">×</a></li>`).join("")}</ul>` : ""}
      <p>${!E.n ? "Aucune couche notée pour ce produit." : E.fini ? `<span class="ok">Finition terminée (${E.n} couches).</span> Bois utilisable à partir du <b>${esc(fdt(E.util))}</b>.` : `Couche ${E.n} sur ${E.P[2]} faite. Prochaine couche possible : <b>${esc(fdt(E.proch))}</b>${E.proch <= Date.now() ? " (c'est bon, c'est sec)" : ""}.`}</p>
      ${E.k === "huile" || E.k === "satur" ? `<div class="warn">Chiffons imbibés d'huile : ils peuvent prendre feu tout seuls en séchant. Les étaler à plat dehors jusqu'à ce qu'ils soient durs, ou les garder dans un bocal d'eau fermé.</div>` : ""}
      <div class="btns"><button class="btn sec" id="fn_add">${E.fini ? "Ajouter une couche d'entretien" : "Couche " + (E.n + 1) + " faite maintenant"}</button>${E.n && !E.fini && E.proch > Date.now() ? `<button class="btn sec" id="fn_rap">Me prévenir pour la couche ${E.n + 1}</button><button class="btn sec" id="fn_ics">Ajouter à mon agenda</button>` : ""}</div>`;
  }
  const STATUTS = [["idee", "Idée"], ["achats", "Achats à faire"], ["cours", "En cours"], ["fini", "Terminé"]];
  function suiviHTML(p) {
    const ph = p.photos || [];
    return `<div class="panel noprint" id="suivi"><h3 style="margin-top:0">Suivi de mon projet</h3><div class="sform"><label style="font-size:12.5px">Statut</label><label style="font-size:12.5px">Dépensé (€)</label><select id="sv_st" style="padding:8px">${STATUTS.map((x) => `<option value="${x[0]}" ${(p.statut || "idee") === x[0] ? "selected" : ""}>${x[1]}</option>`).join("")}</select><input inputmode="decimal" id="sv_dep" value="${esc(p.depense || "")}"></div>
      <label style="font-size:12.5px">Notes (cotes modifiées, astuces, ce que je referais autrement…)</label><textarea id="sv_notes" rows="3" style="width:100%">${esc(p.notes || "")}</textarea>
      <h4>Carnet d'atelier</h4>${(() => { const J = p.journal || [], tot = J.reduce((a, x) => a + (Number(x.h) || 0), 0); let est = null; try { if (p.src === "com" || p.src === "pal") { const r0 = p.src === "pal" ? PAL.calc(p.id, p.params) : COM.calc(p.id, p.params); r0.g = r0.g || COM.GEN[p.id]; est = estime(r0, true); } } catch (e) { est = null; }
        return `${J.length ? `<ul>${J.map((x, i) => `<li><b>${esc(new Date(x.d).toLocaleDateString("fr-FR"))}</b> · ${esc(String(x.h).replace(".", ","))} h — ${esc(x.t)} <a href="#" data-jdel="${i}">×</a></li>`).join("")}</ul>` : ""}<p class="muted">Temps passé : <b>${String(Math.round(tot * 10) / 10).replace(".", ",")} h</b>${est ? ` · estimé ≈ ${String(est.h).replace(".", ",")} h` : ""}</p>
        <div class="sform"><label style="font-size:12.5px">Durée de la séance (h)</label><input id="jh" type="number" inputmode="decimal" step="0.5" value="2"><label style="font-size:12.5px">Ce que j'ai fait / problèmes / astuces</label><input id="jt" type="text"></div><div class="btns"><button class="btn sec" id="jadd">Ajouter au carnet</button></div>`; })()}
      ${p.src === "com" || p.src === "pal" ? finitionHTML(p) : ""}${p.type === "elec" ? composantsProjetHTML(p) : ""}
      <h4>Photos de ma réalisation</h4><div style="display:flex;gap:8px;flex-wrap:wrap">${ph.map((u, i) => `<div style="position:relative"><img src="${u}" style="width:110px;height:110px;object-fit:cover;border-radius:8px"><button class="btn sec" data-phdel="${i}" style="position:absolute;top:2px;right:2px;padding:0 6px">×</button><button class="btn sec" data-phtag="${i}" style="position:absolute;bottom:2px;left:2px;padding:0 6px;font-size:12px">${esc((p.phtags || [])[i] || "Étiqueter")}</button></div>`).join("")}</div>
      <div class="btns"><button class="btn sec" id="sv_ph">Ajouter une photo</button>${ph.length ? `<button class="btn sec" id="sv_real">Fiche « ma réalisation » (PDF à partager)</button>` : ""}<input type="file" id="sv_file" accept="image/*" hidden></div><div id="sv_msg" class="muted"></div></div>`;
  }
  function composantsProjetHTML(p) {
    const kit = window.KIT && KIT.KITS[p.id] ? KIT.calc(p.id, p.params || {}) : null; if (!kit) return "";
    if (p.sortis) { const n = Object.keys(p.sortis.q).length; return `<h4>Composants</h4><p>✔ <b>${n} article(s) sortis du stock</b> le ${esc(new Date(p.sortis.d).toLocaleDateString("fr-FR"))} pour ce projet.</p><div class="btns"><button class="btn sec" id="cpRendre">Remettre les composants en stock (projet abandonné ou démonté)</button></div>`; }
    const B = besoinsElec(kit), ok = B.filter((x) => !x.manque).length, manq = B.filter((x) => x.manque);
    return `<h4>Composants</h4><p class="muted" style="margin:0 0 4px">En stock : <b>${ok} / ${B.length}</b> articles complets.${manq.length ? ` Il manque : ${esc(manq.slice(0, 6).map((x) => fq(x.manque, x.u) + " × " + x.nom).join(" ; "))}${manq.length > 6 ? "…" : ""}` : " Tout est là ✔"}</p><div class="btns"><button class="btn sec" id="cpSortir">Lancer le projet : sortir les composants du stock</button></div>`;
  }
  function murRealisations() {
    const L = store.get("ac_projets", []).filter((p) => p.statut === "fini" || (p.photos || []).length), img = (p) => { const ph = p.photos || [], tg = p.phtags || [], i = tg.indexOf("Après"); return ph[i >= 0 ? i : ph.length - 1] || p.thumb || ""; };
    const ov = document.createElement("div"); ov.style.cssText = "position:fixed;inset:0;background:#fffdf8;z-index:999;overflow:auto;padding:14px";
    ov.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:19px">Mon mur de réalisations (${L.length})</b><button class="btn" id="murX">Fermer</button></div>${L.length ? `<div id="murG" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:10px">${L.map((p) => `<figure style="margin:0;background:#fff;border:1px solid var(--bord);border-radius:8px;overflow:hidden">${img(p) ? `<img src="${img(p)}" style="width:100%;aspect-ratio:1;object-fit:cover">` : `<div style="aspect-ratio:1;background:#eee"></div>`}<figcaption style="padding:6px;font-size:13px"><b>${esc(nomCourtProjet(p))}</b><br><span class="muted">${esc(p.date || "")}${p.journal && p.journal.length ? " · " + p.journal.reduce((a, x) => a + (Number(x.h) || 0), 0) + " h" : ""}</span></figcaption></figure>`).join("")}</div><div class="btns"><button class="btn sec" id="murPdf">Exporter en PDF</button></div><div id="murMsg" class="muted"></div>` : `<p class="muted">Passe un projet en « Terminé » ou ajoute-lui une photo pour le voir ici.</p>`}`;
    document.body.appendChild(ov); ovOpen(ov, () => ov.remove()); $("#murX").onclick = () => ovClose(ov);
    if ($("#murPdf")) $("#murPdf").onclick = () => { const host = document.createElement("div"); host.style.cssText = "position:absolute;left:-10000px;top:0;width:800px"; host.innerHTML = L.map((p) => `<h3>${esc(nomCourtProjet(p))}</h3><p class="muted">${esc(p.date || "")}</p>${img(p) ? `<img src="${img(p)}" data-w="90">` : ""}`).join(""); document.body.appendChild(host); Promise.all([...host.querySelectorAll("img")].map((im) => (im.complete ? 0 : new Promise((ok) => { im.onload = im.onerror = ok; })))).then(() => PDFX.exportPDF("Mes réalisations", host, $("#murMsg"))).finally(() => host.remove()); };
  }
  function ficheRealisation(p) {
    const ph = p.photos || [], tg = p.phtags || [], ord = ph.map((u, i) => [u, tg[i] || ""]).sort((a, b) => ["Avant", "Pendant", "", "Après"].indexOf(a[1]) - ["Avant", "Pendant", "", "Après"].indexOf(b[1]));
    let r = null; try { if (p.type === "catalogue" || p.src === "com" || p.src === "pal") { r = p.src === "pal" ? PAL.calc(p.id, p.params) : COM.calc(p.id, p.params); r.g = r.g || COM.GEN[p.id]; } } catch (e) { r = null; }
    const e = r ? estime(r) : null, st = (STATUTS.find((x) => x[0] === p.statut) || [0, ""])[1];
    const host = document.createElement("div"); host.style.cssText = "position:absolute;left:-10000px;top:0;width:800px";
    host.innerHTML = `<p class="lead">${esc(st)}${p.date ? " · " + esc(new Date(p.date).toLocaleDateString("fr-FR")) : ""}</p>` + ord.map(([u, t]) => `${t ? `<h4>${esc(t)}</h4>` : ""}<img src="${u}" data-w="150">`).join("") +
      (r ? `<h3>Caractéristiques</h3><ul><li>Dimensions : ${R(r.bb.x1 - r.bb.x0)} × ${R(r.bb.y1 - r.bb.y0)} × ${R(r.bb.z1 - r.bb.z0)} mm</li><li>Matériaux : ${esc(r.achats.map((a) => a[0]).join(", "))}</li>${e ? `<li>Temps estimé : ${esc(e.txt)} · niveau ${esc(e.niv)}</li>` : ""}<li>Pièces : ${r.parts.reduce((a, x) => a + x.q, 0)}</li></ul>` : "") +
      ((p.fin || []).length ? `<p><b>Finition :</b> ${esc([...new Set(p.fin.map((x) => (FINP.find((y) => y[0] === x.k) || FINP[7])[1]))].join(", "))}, ${p.fin.length} couche(s), dernière le ${esc(new Date(Math.max(...p.fin.map((x) => x.d))).toLocaleDateString("fr-FR"))}.</p>` : "") + (p.depense ? `<p><b>Coût réel :</b> ${esc(p.depense)} €</p>` : "") + (p.notes ? `<h3>Mes notes</h3><p>${esc(p.notes)}</p>` : "") + `<p class="muted">Fabriqué avec Atelier Créateur (Oodadou).</p>`;
    document.body.appendChild(host);
    Promise.all([...host.querySelectorAll("img")].map((im) => (im.complete ? 0 : new Promise((ok) => { im.onload = im.onerror = ok; })))).then(() => PDFX.exportPDF("Ma réalisation — " + nomProjet(p), host, $("#sv_msg"))).finally(() => host.remove());
  }
  function bindSuivi(p, list) {
    const save = (m) => { const i = list.findIndex((x) => x.uid === p.uid); if (i >= 0) list[i] = p; const ok = store.set("ac_projets", list); $("#sv_msg").textContent = ok ? (m || "Enregistré.") : "Mémoire pleine : supprime des photos ou d'anciens projets."; };
    const rer0 = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };
    const kitP = () => (p.type === "elec" && window.KIT && KIT.KITS[p.id] ? KIT.calc(p.id, p.params || {}) : null);
    $("#sv_st").onchange = (e) => { p.statut = e.target.value; save(); majRythme(list);
      if (p.type === "elec" && !p.sortis && (p.statut === "cours" || p.statut === "fini") && kitP() && confirm("Projet lancé : sortir ses composants du stock de composants ?")) { sortirComposants(p, kitP(), list, save); rer0(); } };
    if ($("#cpSortir")) $("#cpSortir").onclick = () => { const k = kitP(); if (!k) return; sortirComposants(p, k, list, save); if (!p.statut || p.statut === "idee" || p.statut === "achats") { p.statut = "cours"; save(); } rer0(); };
    if ($("#cpRendre")) $("#cpRendre").onclick = () => { if (!confirm("Remettre en stock les composants sortis pour ce projet ?")) return; rendreComposants(p, save); rer0(); };
    $("#sv_dep").onchange = (e) => { p.depense = e.target.value; save(); };
    $("#sv_notes").onchange = (e) => { p.notes = e.target.value; save(); };
    $("#sv_ph").onclick = () => $("#sv_file").click();
    $("#sv_file").onchange = async () => { const f = $("#sv_file").files[0]; if (!f) return; const b = await toJpeg(f, 700), u = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); }); p.photos = (p.photos || []).concat([u]).slice(-6); if (!p.thumbOrig) p.thumbOrig = p.thumb || ""; p.thumb = await thumb(b); save("Photo ajoutée."); const y = window.scrollY; render(); window.scrollTo(0, y); };
    document.querySelectorAll("[data-phtag]").forEach((d) => d.onclick = () => { const i = Number(d.dataset.phtag), T = ["", "Avant", "Pendant", "Après"]; p.phtags = p.phtags || []; p.phtags[i] = T[(T.indexOf(p.phtags[i] || "") + 1) % T.length]; d.textContent = p.phtags[i] || "Étiqueter"; save(); });
    if ($("#sv_real")) $("#sv_real").onclick = () => ficheRealisation(p);
    $("#jadd").onclick = () => { const h = Number(String($("#jh").value).replace(",", ".")) || 0, t = $("#jt").value.trim(); if (!h && !t) return; p.journal = (p.journal || []).concat([{ d: Date.now(), h, t }]); save("Ajouté au carnet."); majRythme(list); const y = window.scrollY; render(); window.scrollTo(0, y); };
    const rer = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };
    if ($("#fn_k")) { $("#fn_k").onchange = (e) => { p.fin_k = e.target.value; save(); rer(); };
      $("#fn_add").onclick = () => { const E = finEtat(p); p.fin = (p.fin || []).concat([{ d: Date.now(), k: E.k, n: E.n + 1 }]); p.fin_k = E.k; if (p.statut !== "fini") p.statut = "cours"; save("Couche notée."); rer(); };
      document.querySelectorAll("[data-fndel]").forEach((a) => a.onclick = (e) => { e.preventDefault(); p.fin.splice(Number(a.dataset.fndel), 1); p.fin.filter((x) => x.k === (p.fin_k || finDef(p))).forEach((x, i) => { x.n = i + 1; }); save(); rer(); });
      const lab = () => { const E = finEtat(p); return "Séchage couche " + E.n + " (" + E.P[1].toLowerCase() + ", " + nomCourtProjet(p) + ")"; };
      if ($("#fn_rap")) $("#fn_rap").onclick = () => { const E = finEtat(p), L = store.get("ac_minuteurs", []), nid = E.proch % 2000000000; L.push({ fin: E.proch, label: lab(), nid }); store.set("ac_minuteurs", L); planifNotif(nid, E.proch, lab()); try { if (window.Notification && Notification.permission === "default") Notification.requestPermission(); } catch (e) {} $("#sv_msg").textContent = "Rappel programmé pour le " + fdt(E.proch) + " : il apparaît dans les minuteurs en haut de Mes projets."; };
      if ($("#fn_ics")) $("#fn_ics").onclick = () => { const E = finEtat(p), d = new Date(E.proch), t = nomCourtProjet(p); dlFile("finition_" + t.replace(/[^\wÀ-ÿ]+/g, "_") + ".ics", PLANNING.ics(t, [{ date: PLANNING.ymd(d), heure: Math.min(20, Math.max(8, d.getHours() + 1)), h: 1, label: lab(), titre: "Finition : couche " + (E.n + 1) + " possible (" + t + ")", desc: E.P[5] }]), "text/calendar", $("#sv_msg")); }; }
    document.querySelectorAll("[data-jdel]").forEach((a) => a.onclick = (e) => { e.preventDefault(); p.journal.splice(Number(a.dataset.jdel), 1); save(); majRythme(list); const y = window.scrollY; render(); window.scrollTo(0, y); });
    document.querySelectorAll("[data-phdel]").forEach((d) => d.onclick = () => { p.photos.splice(Number(d.dataset.phdel), 1); if (p.phtags) p.phtags.splice(Number(d.dataset.phdel), 1); if (!p.photos.length && p.thumbOrig != null) p.thumb = p.thumbOrig; save("Photo supprimée."); const y = window.scrollY; render(); window.scrollTo(0, y); });
  }
  function combineHTML(projs) {
    const rs = projs.filter((p) => COM.GEN[p.id]).map((p) => ({ p, r: COM.calc(p.id, p.params) })), parts = [], quinc = new Map(), autres = [];
    let sep = 0; rs.forEach(({ p, r }) => { sep += r.budget || 0; r.parts.forEach((x) => parts.push(Object.assign({}, x, { nom: x.nom + " (" + nomCourtProjet(p) + ")" }))); (r.quinc || []).forEach(([k, v]) => { const o = quinc.get(k); if (typeof v === "number" && (!o || typeof o === "number")) quinc.set(k, (o || 0) + v); else quinc.set(k, o == null ? v : o + " + " + v); }); (r.g.autresFourn ? r.g.autresFourn(r.p) : []).forEach((a) => autres.push([a[0] + " — " + p.titre.split(" (")[0], a[1]])); });
    const p1 = COM.plan1D(parts), pp = COM.planPanneaux(parts), ST = COM.ST, ach = []; let bud = 0;
    Object.keys(p1).forEach((k) => { const st = ST[k], n = p1[k].length; if (st.palette) ach.push(["Palettes EUR récupérées", `${Math.ceil(n / 4)} palette(s)`, st.rayon]); else { ach.push([st.label, `${n} × ${st.L / 1000} m`, st.rayon]); bud += n * st.prix; } });
    Object.keys(pp).forEach((k) => { const st = ST[k], n = pp[k].sheets.length, used = pp[k].sheets.reduce((a, sh) => a + sh.items.reduce((x, it) => x + it.w * it.h, 0), 0) / (st.L * st.W); const f = n === 1 && used <= 0.25 ? 0.3 : n === 1 && used <= 0.5 ? 0.55 : n; ach.push([st.label, n === 1 && used <= 0.25 ? "1/4 de panneau" : n === 1 && used <= 0.5 ? "1/2 panneau" : n + " panneau(x)", st.rayon]); bud += R(st.prix * f); });
    let h = `<h3>Liste de courses combinée (${rs.length} projets)</h3><p class="muted">${rs.map(({ p }) => esc(nomProjet(p))).join(" · ")}</p><div class="tw"><table><tr><th>Article</th><th>Quantité</th><th>Où</th></tr>${ach.map((a) => `<tr><td>${esc(a[0])}</td><td>${esc(a[1])}</td><td>${esc(a[2])}</td></tr>`).join("")}</table></div>`;
    h += `<p class="budget">Budget bois / panneaux / métal ≈ <b>${R(bud)} €</b>${sep > bud ? ` (au lieu de ≈ ${R(sep)} € en achetant chaque projet séparément : <b>${R(sep - bud)} € d'économie</b>)` : ""}.</p>`;
    h += `<h3>Plan de découpe commun</h3>${COM.decoupeSVG(p1, pp, 760)}`;
    if (quinc.size) h += `<h3>Quincaillerie (totaux)</h3><div class="tw"><table>${[...quinc].map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(String(v))}</td></tr>`).join("")}</table></div>`;
    if (autres.length) h += `<h3>Autres fournitures</h3><div class="tw"><table>${autres.map((a) => `<tr><td>${esc(a[0])}</td><td>${esc(String(a[1]))}</td></tr>`).join("")}</table></div>`;
    return h + `<div class="btns noprint"><button class="btn sec" id="combpdf">PDF de la liste combinée</button></div><div id="combmsg" class="muted"></div>`;
  }

  async function dlBin(name, bytes, mime, msg) {
    const Cap = window.Capacitor, FS = Cap && Cap.Plugins && Cap.Plugins.Filesystem, SH = Cap && Cap.Plugins && Cap.Plugins.Share;
    try {
      if (FS && SH && Cap.isNativePlatform && Cap.isNativePlatform()) { let b = ""; for (let i = 0; i < bytes.length; i += 0x8000) b += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); await SAVEFILE.natif(name, btoa(b), null, msg); return; }
      await SAVEFILE.web(name, new Blob([bytes], { type: mime }), msg);
    } catch (e) { if (msg) msg.textContent = "Export annulé : " + (e.message || e); }
  }
  async function dlFile(name, data, mime, msg) {
    const Cap = window.Capacitor, FS = Cap && Cap.Plugins && Cap.Plugins.Filesystem, SH = Cap && Cap.Plugins && Cap.Plugins.Share;
    try {
      if (FS && SH && Cap.isNativePlatform && Cap.isNativePlatform()) { await SAVEFILE.natif(name, data, "utf8", msg); return; }
      await SAVEFILE.web(name, new Blob([data], { type: mime }), msg);
    } catch (e) { if (msg) msg.textContent = "Export annulé : " + (e.message || e); }
  }
  // ---------- export ----------
  function docShell(title, body) {
    const css = [...document.querySelectorAll("style")].map((s) => s.textContent).join("\n");
    return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><style>${css}\nbody{padding:0;background:#fff}main{padding:14px}</style></head><body><main>${body}<p class="muted">Atelier Créateur — pour un PDF : ouvrir dans le navigateur puis Imprimer → Enregistrer en PDF.</p></main></body></html>`;
  }
  // ---------- ce qui sort de l'appli pour d'autres (page HTML, PDF, fichier de projet) : jamais de secret (9.42) ----------
  // nom secret « Mes appareils » (APPLI_SUJET), sujet des alertes (NTFY_SUJET), Wi-Fi, adresses du réseau de la maison
  const masqueCode = (t) => String(t).replace(/(const char\* (?:APPLI_SUJET|NTFY_SUJET) = ")[^"\n]*(")/g, "$1(à prendre dans l'appli)$2")
    .replace(/(const char\* (?:WIFI_NOM|WIFI_SSID) = ")[^"\n]*(")/g, "$1MaBox$2").replace(/(const char\* (?:WIFI_MDP|WIFI_PASS) = ")[^"\n]*(")/g, "$1motdepasse$2")
    .replace(/(const uint8_t IP_APPAREIL\[4\] = \{)[^}]*(\}, IP_BOX\[4\] = \{)[^}]*(\})/g, "$1192, 168, 1, 200$2192, 168, 1, 1$3");
  const DEJA_MASQUE = /^(MaBox|motdepasse|\(à prendre dans l'appli\)|\(secret retiré\))$/;
  const remplace = (n) => /ssid/i.test(n) ? "MaBox" : /pass|pwd|mdp/i.test(n) ? "motdepasse" : "(secret retiré)";
  const masqueTexte = (t) => masqueCode(t)
    .replace(/(WiFi\.begin\(\s*")[^"\n]*("\s*,\s*")[^"\n]*(")/g, "$1MaBox$2motdepasse$3")
    .replace(/(#define\s+(\w+)\s+")([^"\n]*)(")/g, (m, a, n, v, b) => /SSID|PASS|PWD|MDP|TOKEN|API_?KEY|SECRET|AUTH_?(KEY|TOKEN|CODE)/i.test(n) && !DEJA_MASQUE.test(v) ? a + remplace(n) + b : m)
    .replace(/(\b(?:const\s+)?(?:char|String)\s*\*?\s*(?:const\s+)?(\w+)\s*(?:\[\s*\d*\s*\])?\s*=\s*")([^"\n]*)(")/g, (m, a, n, v, b) => /ssid|pass|pwd|mdp|token|api_?key|secret|auth_?(key|token|code)/i.test(n) && !DEJA_MASQUE.test(v) ? a + remplace(n) + b : m)
    .replace(/Wi-Fi : « [^»\n]* » \([^)\n]*\)\. Son mot de passe[^\n]*/g, "Wi-Fi : retiré pour le partage (chacun choisit le sien dans l'appli).");
  function sansSecrets(root) {
    root.querySelectorAll("code, pre").forEach((c) => { if (!c.querySelector("*")) c.textContent = masqueCode(c.textContent); });
    root.querySelectorAll("[data-kp=appli],[data-kp=sujet],[data-kp=ip],[data-kp=ipbox]").forEach((i) => { i.setAttribute("value", "(dans l'appli)"); i.value = "(dans l'appli)"; });
    root.querySelectorAll("select[data-kp=wifi]").forEach((x) => { const sp = document.createElement("span"); sp.textContent = "Wi-Fi choisi dans l'appli"; x.replaceWith(sp); });
    root.querySelectorAll(".reg-adr, .ap-adr, #dosInfo, #dosMsg, .wf-l, .wf-ssid, #histP, #adBox, #afBox, #nomP").forEach((x) => x.remove());
    return root;
  }
  const htmlSansSecrets = (h) => { const d = document.createElement("div"); d.innerHTML = h; return sansSecrets(d).innerHTML; };
  // PDF : fait sur une copie de la page, sans secret
  if (window.PDFX && !PDFX.__propre) { const exp0 = PDFX.exportPDF; PDFX.exportPDF = async (t, root, msg) => {
    if (!root) return exp0(t, root, msg);
    const c = sansSecrets(root.cloneNode(true)); c.removeAttribute("id"); c.style.cssText = "position:absolute;left:-10000px;top:0;width:" + (root.offsetWidth || 800) + "px";
    document.body.appendChild(c); try { return await exp0(t, c, msg); } finally { c.remove(); } }; PDFX.__propre = true; }
  async function exporter(title, body, msg) {
    body = htmlSansSecrets(body);
    const html = docShell(title, body), name = (title || "fiche").replace(/[^\wÀ-ÿ -]/g, "").trim().replace(/\s+/g, "_") + ".html";
    const Cap = window.Capacitor, FS = Cap && Cap.Plugins && Cap.Plugins.Filesystem, SH = Cap && Cap.Plugins && Cap.Plugins.Share;
    try {
      if (FS && SH && Cap.isNativePlatform && Cap.isNativePlatform()) {
        await SAVEFILE.natif(name, html, "utf8", msg);
        return;
      }
      await SAVEFILE.web(name, new Blob([html], { type: "text/html" }), msg);
    } catch (e) { if (msg) msg.textContent = "Export annulé ou impossible : " + (e.message || e); }
  }

  // ---------- guides ----------
  const PARCOURS = [
    ["caisse_outils", "Mesurer, tracer d'équerre, scier droit, visser avec avant-trou."],
    ["nichoir", "Coupes en biais, perçage à la scie cloche, assemblage d'une boîte, bois extérieur."],
    ["planche_decouper", "Collage de planches sur chant, serrage, rabotage / ponçage, finition alimentaire."],
    ["tabouret_bas", "Pieds et traverses, équerrage d'un piètement, assemblage solide qui ne bouge pas."],
    ["etagere_murale", "Fixation au mur (chevilles adaptées), niveau, charge et flèche d'une tablette."],
    ["banc_commerce", "Grand assemblage, longerons anti-vrillage, finition extérieure."],
    ["chevet_tiroir", "Caisson, tiroir sur coulisses, réglage des jeux, façade alignée."],
    ["table_basse_c", "Plateau large, mouvement du bois, tourillons ou tenons, finition huilée."],
  ];
  function parcoursHTML() { const done = store.get("ac_parcours", []); const L = PARCOURS.filter((x) => COM.GEN[x[0]]); const n = L.filter((x) => done.includes(x[0])).length;
    return `<div class="panel"><h3 style="margin-top:0">Je débute : parcours en ${L.length} projets</h3><p class="muted">Chaque projet apprend un geste de plus. ${n}/${L.length} terminé(s).</p><div class="cov"><i style="width:${Math.round(n / L.length * 100)}%"></i></div><ol>${L.map((x) => { const i = CAT.findIndex((c) => c.src === "com" && c.id === x[0]); return `<li style="margin:6px 0"><label><input type="checkbox" data-pc="${x[0]}" ${done.includes(x[0]) ? "checked" : ""}> <a href="#" data-li="${i}"><b>${esc(COM.GEN[x[0]].titre)}</b></a></label><br><span class="muted">${esc(x[1])}</span></li>`; }).join("")}</ol></div>`; }
  function essencesHTML() { if (!window.ESSENCES) return ""; const st = (n) => "●".repeat(n) + "○".repeat(5 - n);
    return `<div class="panel"><h3 style="margin-top:0">Bibliothèque des essences de bois</h3><p class="muted">Dureté et difficulté de travail de 1 à 5. Touche une essence pour le détail.</p>${ESSENCES.map((e) => `<details style="border-bottom:1px solid var(--bord);padding:4px 0"><summary><b>${esc(e[1])}</b> <span class="muted">dureté ${st(e[3])} · ${/^Oui/.test(e[4]) ? "extérieur ✓" : "intérieur"}</span></summary><ul><li><b>Densité :</b> ${e[2] ? e[2] + " kg/m³" : "variable"}</li><li><b>Extérieur :</b> ${esc(e[4])}</li><li><b>Travail :</b> ${st(e[5])}</li><li><b>Usages :</b> ${esc(e[6])}</li><li><b>Finition :</b> ${esc(e[7])}</li><li>${esc(e[8])}</li></ul></details>`).join("")}</div>`; }
  function cadeauxHTML() { const L = CAT.filter((c) => c.src === "com" && ["Petits objets", "Déco", "Maison", "Jeux", "Enfants", "Luminaires"].includes(c.cat)).map((c) => ({ c, e: estimeCat(c), b: (() => { try { return COM.calc(c.id, {}).budget || 0; } catch (er) { return 99; } })() })).filter((x) => x.e && x.e.h <= 4 && x.b <= 50).sort((a, b) => a.e.h - b.e.h).slice(0, 16);
    return L.length ? `<div class="panel"><h3 style="margin-top:0">Cadeaux à faire en un après-midi</h3><p class="muted">Moins de 4 h de travail et moins de 50 € de bois.</p><ul>${L.map((x) => `<li><a href="#" data-li="${CAT.indexOf(x.c)}">${esc(x.c.g.titre)}</a> <span class="muted">· ${esc(x.e.txt)} · ≈ ${x.b} €</span></li>`).join("")}</ul></div>` : ""; }
  const catLab = () => (S.q || "").trim() ? "recherche dans tout le catalogue" : S.filtre === "Tous" ? "Tout le catalogue" : S.filtre;
  // ---------- mode d'emploi / à propos ----------
  function renderAPropos() {
    store.set("ac_apropos_vu", 1);
    const nCat = CAT.filter((c) => c.src !== "distil" && c.src !== "config").length, nEl = (window.ELEC || []).length, nOut = window.OUTILLAGE ? OUTILLAGE.S.reduce((a, s) => a + s.r.length, 0) : 0;
    const sec = (t, l) => `<div class="panel"><h3 style="margin-top:0">${t}</h3><ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul></div>`;
    $app.innerHTML = `<h2>Mode d'emploi</h2>
      <p><b>Atelier Créateur</b> est un atelier de poche : des projets à fabriquer soi-même, avec tout ce qu'il faut pour les réaliser — dimensions, plans, liste de courses, outils, étapes, et pour l'électronique le câblage et le programme. Tout est calculé sur le téléphone (ou le PC), <b>sans connexion</b> et sans compte.</p>
      ${sec("Ce qu'il y a dedans", [
        `<b>${nCat} projets</b> : meubles (bois du commerce, bois de palette, option métal), objets, tournage, résine, impression 3D, jardin, entretien écologique, calculateurs.`,
        `<b>${nEl} montages électroniques clé en main</b> (Arduino / ESP32) : compteur Linky, batterie et production solaire, chauffe-eau solaire, arrosage, niveau de cuve, ruche, poulailler, alarmes gel / fuite / fosse, météo, éclairage d'escalier…`,
        "<b>Distillerie</b> : eaux-de-vie et liqueurs, calculs (dilution, rendement), fermentation, carnet de distillation, étiquettes.",
        `<b>Outillage à avoir</b> : ${nOut} outils et fournitures avec références (RS, Farnell, Würth, Gotronic…), à cocher au fur et à mesure.`])}
      ${sec("Comment s'en servir", [
        "<b>☰ Menu</b> (en haut à gauche) : toutes les rubriques ; <b>⌂</b> ramène à l'accueil depuis n'importe où ; le bouton retour du téléphone revient en arrière.",
        "<b>Recherche</b> : n'importe quel mot du nom ou de la description (« banc », « ruche », « LoRa », « table 120x60 chêne »).",
        "<b>Étoiles et prix</b> : chaque carte affiche la facilité (★★★★★ = très facile, ★ = pour confirmés) et le coût estimé (matériaux, composants ou fournitures). Sous la recherche : filtrer par facilité ou par budget, et trier (plus faciles, moins chers…). Les mêmes choix existent dans Mes projets. Le coût est calculé pour les dimensions par défaut (prix indicatifs) ; les montages électroniques affichent le prix du niveau le moins cher.",
        "<b>Une fiche</b> : on règle les dimensions ou les options, et le plan, le débit, le plan de découpe, la liste de courses et le prix se recalculent. En tête, un rendu de l'objet fini à tes cotes ; « ▶ Voir des vidéos de fabrication » ouvre les vidéos YouTube du même projet.",
        "<b>Partir d'une vidéo YouTube</b> (Créer) : colle le lien d'une vidéo vue sur YouTube ; l'appli lit son titre et propose le modèle le plus proche du catalogue (cotes, courses, prix). Avec une IA (clé), une fiche sur mesure est préparée d'après la vidéo ; Gemini sait regarder la vidéo elle-même.",
        "<b>Un montage électronique</b> : on choisit le niveau (Base, Confort, Pro) et ses réglages ; l'appli calcule le schéma de câblage broche par broche, l'alimentation, les câbles, le coffret, la nomenclature chiffrée, le montage, les essais et le programme à copier ou télécharger (.ino).",
        "<b>⚙️ Réglages du programme</b> (partie Programme d'un montage) : seuils d'alerte, fréquence des mesures, corrections des sondes (étalonnage), relevé, sujet des alertes ntfy… Chaque valeur est expliquée ; le programme se met à jour tout seul (blocs « RÉGLAGES » en tête). Le nom et le mot de passe du Wi-Fi ne sont jamais enregistrés dans l'appli : ils se tapent dans Arduino IDE.",
        "<b>🔌 Câblage pas à pas</b> (dans chaque montage, sous le schéma de câblage) : une seule connexion par étape, à cocher au fur et à mesure ; le dessin du montage (carte, plaque d'essai, fils, résistances avec leurs anneaux de couleur) montre en couleur le fil de l'étape en cours. Chaque résistance est expliquée patte par patte. Version « sans plaque » : les points à réunir pour chaque liaison.",
        "<b>📶 Mes Wi-Fi</b> (Réglages, ou « Wi-Fi de la box » dans les réglages d'un montage connecté) : le nom et le mot de passe de ta box, enregistrés une seule fois (dans ton compte, ou seulement sur cet appareil). Pour chaque montage, tu choisis la box : elle est écrite toute seule dans le programme quand tu le copies ou le télécharges. Jamais dans un partage, une sauvegarde ni un QR code ; à l'écran, le mot de passe reste masqué.",
        "<b>Wi-Fi et réseau d'un montage connecté</b> : le nom de l'appareil (sa page http://nom.local, un nom différent pour chaque appareil), son adresse (donnée par la box, ou fixe) et l'adresse de sa page, dans les réglages du programme. Sur l'écran des montages qui en ont un : un voyant en haut à droite (3 barres : connecté à la box ; croix qui clignote : pas de box) et, sans box, l'état du Wi-Fi quelques secondes de temps en temps (mot de passe refusé, box introuvable…).",
        "<b>Un projet de Mes projets reste modifiable</b> : ses réglages se changent dans le projet et y sont enregistrés (programme, courses et câblage suivent). Chaque changement et chaque programme copié est noté dans son historique. Le même montage enregistré à nouveau depuis le catalogue : l'appli propose de mettre le projet à jour plutôt que d'en faire un deuxième.",
        "<b>📁 Dossier du projet sur l'ordinateur</b> (bouton d'un projet électronique) : un dossier par projet, avec le programme prêt à ouvrir dans Arduino IDE, ses versions successives, la fiche, la liste de courses, le câblage pas à pas et l'historique. Sur PC (Chrome, Edge, Opera), tu choisis l'endroit une seule fois, puis chaque programme copié depuis le projet y est rangé ; ailleurs, le dossier se télécharge en zip.",
        "<b>✏️ Renommer un projet</b> (en haut d'un projet de Mes projets) : un nom à toi, par exemple « Station météo de l'atelier + bouton écran » ; le montage d'origine reste indiqué (« d'après… »). Le nom suit le projet partout : liste, PDF, dossier, partage.",
        "<b>🤖 Adapter un projet avec l'IA</b> (en bas d'un projet électronique, ou d'une fiche faite par l'IA) : décris ce que tu veux changer (« un bouton en façade pour éteindre l'écran », « sans la sonde extérieure »…). L'IA propose les pièces, le câblage et le programme complet ; l'appli vérifie les broches et garde cette version dans le projet, avec un retour possible au montage d'origine. Le programme adapté est à « Vérifier » dans Arduino IDE avant de le téléverser. L'IA ne reçoit jamais ton Wi-Fi ni tes noms secrets.",
        "<b>Partager un projet</b> (« Partager ce projet (fichier) », ou onglet Partage › « Joindre un de mes projets ») : le fichier part sans ton Wi-Fi, ni tes noms secrets, ni les adresses de ton réseau, ni tes photos. Celui qui le reçoit l'ajoute à ses projets (« 📥 Ajouter à mes projets » dans l'onglet Partage, ou « Importer un projet ») : un montage connecté reçoit ses propres noms secrets. Un fichier texte joint (.ino, .txt…) est nettoyé de la même façon ; une sauvegarde complète ne se partage pas.",
        "<b>📶 Appareil Bluetooth</b> (menu ☰, ou « Mes appareils connectés ») : le pH-mètre de poche et l'humidimètre à bois (Atelier, Pro) envoient leurs mesures au téléphone ou au PC, de près et sans internet (appli Android, ou Chrome / Edge / Opera). « 📌 Noter » garde un relevé dans le carnet (export Excel) ; le suivi du séchage note les pesées de chaque pièce (ébauches de tournage, planches) et dit quand elle est sèche. Sur iPhone : l'appli gratuite Bluefruit Connect affiche les mesures.",
        "<b>Station météo : options</b> : sonde extérieure oui ou non (Pro), bouton en façade pour allumer ou éteindre l'écran, et extinction toute seule de l'écran au bout de quelques minutes.",
        "<b>Commande rapide</b> (radar avec l'ampli à câbler soi-même) : sous la nomenclature, les lignes Mouser et Farnell prêtes à coller dans leur formulaire de commande rapide (bouton « 📋 Copier ») ; ne commander que chez un des deux. « 📊 Classeur Excel du radar » : fournisseurs, nomenclature avec les variantes, calculs de l'ampli et listes de commande, dans un fichier Excel.",
        "<b>Déjà installé ?</b> Pour un nouveau montage, « Programmer pas à pas » se souvient de ce qui est déjà installé sur ton ordinateur (Arduino IDE, cartes ESP32, pilote, bibliothèques) : un clic pour confirmer, et seules les étapes et les bibliothèques qui manquent restent. En haut du montage, « ce qui te manque » : logiciels, bibliothèques, matériel de câblage.",
        "<b>Mes appareils connectés</b> (menu ☰) : le dernier état de chaque montage Wi-Fi (station météo, serre, radar…), de partout, même loin de chez toi. Un montage s'y ajoute tout seul quand tu copies ou télécharges son programme. Les appareils envoient leur état par ntfy.sh (gratuit, sans compte) sous un nom secret tiré au hasard ; ntfy gratuit : 250 messages par jour pour toute la maison, alertes comprises.",
        "<b>Mon stock</b> : le bois, les panneaux, les produits de finition et les <b>composants électroniques</b> que tu as. Les fiches en tiennent compte (ce qui manque, ce qu'il reste à acheter) ; un montage électronique lancé sort ses composants du stock, et les y remet si on l'abandonne. Tout le stock (composants avec références fournisseurs, bois, finitions, outillage) s’exporte en un seul fichier Excel « Mon stock » : modifie-le dans Excel puis réimporte-le.",
        "<b>Mes projets</b> : « + Nouveau projet personnel » pour décrire ton propre meuble, objet ou montage (pièces, courses, étapes, notes), modifiable à tout moment et complété par l'IA si elle est allumée ; garder ses projets en cours ; sur chaque fiche, des notes personnelles, des minuteries (séchage, collage, avec rappel) et un journal de finition.",
        "<b>Réglages et mon atelier</b> : cocher ses outils pour ne voir que ce qu'on peut faire ; synchronisation par compte ; sauvegarder ou restaurer toutes ses données (fichier à garder).",
        "<b>Un montage électronique, du test à la carte</b> : bouton « Câblage d'essai, carte maison, circuit imprimé » : 1) plan sur plaque d'essai sans soudure (ou en volant) pour tester, 2) carte soudée sur plaque à pastilles, 3) circuit imprimé à faire fabriquer (fichiers à télécharger, pièces reliées au stock). Bouton « Programmer la carte » : logiciels, pilotes, pas à pas."])}
      ${sec("Téléphone, version en ligne ou fichier PC", [
        "<b>Appli Android (APK)</b> : s'installe sur le téléphone, fonctionne hors ligne et propose elle-même les nouvelles versions.",
        `<b>Version en ligne</b> (PC, tablette, iPhone) : <a href="${esc((window.MAJ && MAJ.SITE) || "https://oodadou.github.io/atelier-createur-apk/")}" target="_blank" rel="noopener">${esc(((window.MAJ && MAJ.SITE) || "https://oodadou.github.io/atelier-createur-apk/").replace(/^https:\/\//, ""))}</a>. Toujours à jour (un bandeau orange « Recharger maintenant » apparaît quand une nouvelle version sort), marche hors ligne après la première ouverture ; sur PC, Chrome ou Edge proposent « Installer » pour l'avoir comme un programme. Pour la donner à quelqu'un, le lien suffit.`,
        "<b>Fichier PC</b> (zip, pour un PC sans Internet) : dossier <code>Atelier_Createur_PC</code> (le fichier <code>Atelier_Createur_PC.html</code> à ouvrir dans le navigateur + le dossier <code>cartes</code> à laisser à côté, pour télécharger les circuits imprimés). Même contenu, hors ligne. Il signale les nouvelles versions, mais il faut récupérer et décompresser le nouveau dossier à chaque fois.",
        "<b>Donner l'appli à quelqu'un</b> : menu ☰ › « Donner l'appli à quelqu'un » : les QR codes à scanner avec l'appareil photo du téléphone, et les liens à envoyer par SMS, mail ou WhatsApp.",
        "<b>Données</b> : sans compte, elles restent dans l'appareil ; on les passe de l'un à l'autre par fichier ou QR codes (menu ☰ › Sauvegarder / transférer). Avec un <b>compte de synchronisation</b> (ci-dessous), elles se synchronisent toutes seules."])}
      ${sec("Synchronisation (compte par adresse mail)", [
        "N'importe quelle adresse mail + un mot de passe. Même compte sur le téléphone et sur le PC : projets, stock, notes, réglages, cases cochées se retrouvent des deux côtés. Hors ligne, rien ne change ; la synchro se fait dès qu'il y a Internet (ouverture, quelques secondes après une modification, au retour dans l’appli, toutes les 5 minutes, passage en arrière-plan, ou bouton « Synchroniser maintenant »).",
        "<b>Rien à configurer</b> : Réglages › Synchronisation › « Créer mon compte » sur le premier appareil, puis « Se connecter » avec la même adresse sur les autres. « Mot de passe oublié » envoie un mail pour en choisir un nouveau.",
        "Ce qui ne part jamais : les clés API d'IA, le mot de passe (Firebase le vérifie, l'appli ne le garde pas), les réglages de synchro. Les photos des projets sont synchronisées aussi (gratuit jusqu'à 1 Go).",
        "<b>Supprimer son compte</b> : Réglages › Synchronisation › « Supprimer mon compte et mes données en ligne » (mot de passe demandé). Le compte, les données synchronisées et tes partages sont effacés des serveurs ; une case permet d'effacer aussi tout ce qui est sur l'appareil. Possible aussi depuis la version en ligne, sans l'appli.",
        "<a href='confidentialite.html' data-conf>Confidentialité</a> : ce que l'appli garde, où, qui peut le voir et comment tout supprimer."])}
      ${sec("Partage entre utilisateurs", [
        "Menu › Partage entre utilisateurs (avec ton compte de synchronisation) : publie un projet avec ses fichiers (PDF, STL, DXF, DWG, STEP, KiCad, Gerber, photos, tableurs…) et télécharge ceux des autres. Chaque fichier indique les logiciels GRATUITS qui l'ouvrent.",
        "L'espace commun gratuit fait 1 Go pour tout le monde : 5 Mo maxi par fichier et 20 Mo par partage. Un fichier plus gros est annoncé « sur demande » : on clique « Demander par mail » et l'auteur l'envoie directement (WeTransfer, SwissTransfer, Drive…). Pour cela, l'auteur doit cocher « me contacter par mail » en publiant.",
        "<b>À qui ?</b> Chaque partage est soit pour tous les utilisateurs, soit seulement pour des amis choisis : dans « Mes amis » (en bas de la page Partage), ajoute l'adresse mail avec laquelle ton ami se connecte à l'appli. Il n'a rien à accepter et il est le seul (avec toi) à voir le partage.",
        "<b>Nouveautés</b> : les partages arrivés depuis ta dernière visite portent l'étiquette « Nouveau », ceux réservés à toi « 🔒 Pour toi », et une pastille verte s'affiche dans le menu à côté de « Partage entre utilisateurs ». Les partages restent sur leur page, à part du catalogue de l'appli.",
        "Seul l'auteur peut supprimer son partage ; « Signaler » prévient le modérateur. Les programmes (.exe, .apk, scripts) sont refusés."])}
      ${sec("IA (bouton « IA » en haut)", [
        "<b>Éteinte</b> (par défaut) : l'appli est une base de données complète hors ligne ; aucune proposition d'IA nulle part.",
        "<b>Allumée</b> : « Personnaliser » apparaît sur les fiches et les montages pour les adapter à tes envies, l'onglet Créer prépare des fiches sur mesure à partir d'une photo, et le stock peut se remplir par photo.",
        "<b>Avec un compte d'assistant IA</b> (Claude, ChatGPT, Gemini, Le Chat, Copilot…, gratuit ou abonnement) : un abonnement ne peut pas être branché directement dans une autre application ; l'appli prépare la demande (texte + photo), l'ouvre dans l'appli ou le site de ton assistant, et tu recolles la réponse. Ça ne coûte rien de plus que ton abonnement.",
        "<b>Compte gratuit</b> : aucun coût. Claude gratuit a une limite par session qui se remet à zéro toutes les 5 heures (elle varie selon l'affluence) et prévient quand elle est atteinte ; il n'existe pas de compteur pour un compte gratuit (les jauges de Paramètres › Utilisation sont réservées aux abonnements). Les photos, les fiches complètes et les longues conversations consomment le plus : ouvre une nouvelle conversation par projet. Réglages › IA compte les demandes préparées depuis l'appareil (total et 5 dernières heures).",
        "<b>Avec une clé API</b> (Claude, ChatGPT, Gemini ou Mistral : compte « développeur » séparé, payé à l'usage) : tout se fait dans l'appli. Chaque demande consomme des « jetons » (≈ 1 jeton = ¾ de mot) : la demande + la photo à l'aller, la fiche au retour. Une fiche complète ≈ 5 000 à 15 000 jetons, soit quelques centimes. Réglages › IA affiche les jetons utilisés depuis cet appareil ; le montant exact se voit sur le tableau de bord de ton compte (lien dans Réglages)."])}
      ${sec("À savoir", [
        "Les montages électroniques ont été vérifiés par ordinateur (programmes compilés, câblage contrôlé), <b>pas encore sur de vraies cartes</b> : commencer sur table, avec une alimentation de labo à limitation de courant.",
        "Tout ce qui touche au 230 V : hors tension, dans un coffret fermé, derrière un différentiel 30 mA ; en cas de doute, faire vérifier par un électricien.",
        "Distillation : ne jamais laisser un alambic sans surveillance ; elle est réglementée, vérifier ce qui est permis chez soi.",
        "Prix et références fournisseurs indicatifs : vérifier le stock au moment de commander.",
        "<b>Mises à jour</b> : au démarrage (s'il y a Internet), l'appli regarde si une nouvelle version est publiée et propose de la télécharger ; sur le téléphone, on ouvre ensuite le fichier .apk et on choisit « Mettre à jour » (projets et réglages conservés). Réglages › Mises à jour : vérifier à la main ou couper la vérification."])}
      <p class="muted">Atelier Créateur v${APP_VERSION} — Oodadou.</p>`;
  }
  function renderOutillage() { if (!window.OUTILLAGE) { $app.innerHTML = "<p>Module absent.</p>"; return; } OUTILLAGE.render($app, { esc, store }); }
  // ---------- menu principal (à gauche) : rubriques du catalogue + pages de l'appli ----------
  const MENU = [["Mes listes", ["Tous", "★ Favoris", "Récents", "Mes notes"]], ["Maison et déco", ["Maison", "Déco", "Rangement", "Luminaires", "Petits objets"]], ["Enfants, animaux, jeux", ["Enfants", "Animaux", "Jeux"]], ["Extérieur et jardin", ["Jardin", "Jardinage", "Van & tiny house"]], ["Autonomie", ["Autonomie", "Électronique", "Entretien écolo", "Recyclage"]], ["Distillerie", ["Distillerie", "@distillerie"]], ["Atelier et techniques", ["Atelier", "Outils", "Techniques", "Calculs", "Impression 3D", "Forge & fonte"]], ["Par matériau", ["Palette", "Métal", "Résine", "Tournage"]], ["Bâtiment et électrotechnique", ["@config", "Électricité", "Plomberie", "Électrotechnique"]]];
  const PAGES = [["creer", "Créer (photo, description)"], ["projets", "Mes projets"], ["appareils", "Mes appareils connectés"], ["ble", "📶 Appareil Bluetooth (pH-mètre, humidimètre)"], ["stock", "Mon stock"], ["guides", "Guides"], ["outillage", "Outillage à avoir"], ["partage", "Partage entre utilisateurs"], ["reglages", "Réglages et mon atelier"], ["donnees", "Sauvegarder / transférer (PC ↔ téléphone)"], ["donner", "Donner l'appli à quelqu'un"], ["apropos", "Mode d'emploi"]];
  let famN = null;
  const famCount = (f) => { if (!famN) famN = {}; if (f === "★ Favoris" || f === "Récents" || f === "Mes notes") return CAT.filter((c) => okFam(c, f)).length; if (famN[f] == null) famN[f] = CAT.filter((c) => (f === "Distillerie" || c.src !== "distil") && okFam(c, f)).length; return famN[f]; };
  function menuRender() {
    const m = $("#menu"); if (!m) return; const cat = S.view === "catalogue" && !S.sel;
    const item = (f) => f === "@distillerie" ? `<button class="mi ${S.view === "distillerie" ? "on" : ""}" data-mv="distillerie"><span>Calculs, fermentation, étiquettes, carnet</span></button>` : f === "@config" ? `<button class="mi ${S.view === "config" ? "on" : ""}" data-mv="config"><span>Configurateur maison (élec, plomberie, pompes)</span></button>` : `<button class="mi ${cat && !S.q && S.filtre === f ? "on" : ""}" data-mf="${esc(f)}"><span>${esc(f === "Tous" ? "Tout le catalogue" : f === "Distillerie" ? "Eaux-de-vie et liqueurs" : f)}</span><small>${famCount(f)}</small></button>`;
    const ouvert = (g) => (cat && g[1].includes(S.filtre)) || (S.view === "distillerie" && g[0] === "Distillerie") || (S.view === "config" && g[0] === "Bâtiment et électrotechnique") || m._open === g[0];
    m.innerHTML = `<div class="mt"><span>Menu</span><button id="mClose" aria-label="Fermer le menu">×</button></div><button class="mi top ${cat && S.filtre === "Tous" && !S.q ? "on" : ""}" data-home="1"><span>⌂ Accueil</span></button><h5>Catalogue</h5>` +
      MENU.map((g) => `<details ${ouvert(g) ? "open" : ""} data-mg="${esc(g[0])}"><summary>${esc(g[0])}</summary>${g[1].map(item).join("")}</details>`).join("") +
      `<h5>Mon atelier</h5>` + PAGES.map(([v, l]) => `<button class="mi top ${S.view === v ? "on" : ""}" data-mv="${v}"><span>${esc(l)}${v === "partage" && (store.get("ac_partage_nouv", {}) || {}).n ? `<span class="nbadge" title="Nouveaux partages">${store.get("ac_partage_nouv", {}).n}</span>` : ""}</span></button>`).join("");
    m.querySelectorAll("[data-mf]").forEach((b) => b.onclick = () => { goHome(b.dataset.mf); });
    m.querySelectorAll("[data-mv]").forEach((b) => b.onclick = () => { goHome(null, b.dataset.mv); });
    m.querySelector("[data-home]").onclick = () => goHome("Tous");
    m.querySelectorAll("details").forEach((d) => d.ontoggle = () => { if (d.open) m._open = d.dataset.mg; });
    $("#mClose").onclick = () => menuOpen(false);
  }
  // sur téléphone, le menu ouvert se referme avec le bouton retour
  function menuOpen(o) { const m = $("#menu"), was = m.classList.contains("open"); m.classList.toggle("open", o); $("#menuov").classList.toggle("open", o);
    if (o && !was && window.innerWidth < 1000) { m.setAttribute("data-ov", "1"); m._close = () => { m._close = null; m.removeAttribute("data-ov"); m.classList.remove("open"); $("#menuov").classList.remove("open"); }; navPush(); }
    else if (!o && m.hasAttribute("data-ov")) { m._close = null; m.removeAttribute("data-ov"); navPop(); } }
  // retour à l'accueil (ou à une rubrique / une page) depuis n'importe où : referme fiches, projets, fenêtres
  function goHome(filtre, vue) {
    document.querySelectorAll("[data-ov]").forEach((o) => { if (o._close) o._close(); else o.remove(); });
    S.view = vue || "catalogue"; S.sel = null; S.tsel = null; S.projet = null; S.persoEdit = null; S.fromStock = false; S.retourVue = null; NAV.pile.length = 0; NAV.sub = false;
    if (filtre) { S.filtre = filtre; S.q = ""; }
    if (NAV.n > 0) { NAV.skip++; const k = NAV.n; NAV.n = 0; try { history.go(-k); } catch (e) { NAV.skip = 0; } }
    menuOpen(false); render(); window.scrollTo(0, 0);
  }
  $("#bMenu").onclick = () => { menuRender(); menuOpen(true); };
  $("#menuov").onclick = () => menuOpen(false);
  $("#bHome").onclick = () => goHome("Tous"); $("#bHome2").onclick = () => goHome("Tous");
  function majIA() { const b = $("#bIA"); if (!b) return; const on = iaOn(); b.classList.toggle("on", on); b.title = on ? "IA allumée : appuie pour l'éteindre" : "IA éteinte (base de données seule) : appuie pour l'allumer"; b.setAttribute("aria-pressed", on ? "true" : "false"); }
  $("#bIA").onclick = () => { const on = !iaOn(); store.set("ac_ia", on); majIA();
    if (on && !mode()) { S.sel = null; S.view = "reglages"; render(); setTimeout(() => { const p = $("#iaPanel"); if (p) { p.scrollIntoView({ block: "start" }); p.style.outline = "3px solid #2f9e44"; } }, 50); return; }
    const y = window.scrollY; render(); window.scrollTo(0, y); };
  majIA();
  if (window.SYNC) SYNC.auto(() => { const y = window.scrollY; render(); window.scrollTo(0, y); });
  const majHH = () => document.documentElement.style.setProperty("--hh", document.querySelector("header").offsetHeight + "px"); majHH(); window.addEventListener("resize", majHH);
  function renderDistillerie() { if (!window.DISTIL) { $app.innerHTML = "<p>Module distillerie absent.</p>"; return; } DISTIL.render($app, { esc, store, $, modeAtelier, rappel: (mn, lab) => { const L = store.get("ac_minuteurs", []), fin = Date.now() + mn * 60000, nid = fin % 2000000000; L.push({ fin, label: lab, nid }); store.set("ac_minuteurs", L); planifNotif(nid, fin, lab); try { if (window.Notification && Notification.permission === "default") Notification.requestPermission(); } catch (e) {} } }); }
  function renderGuides() {
    let h = `<h2>Guides</h2>${parcoursHTML()}${cadeauxHTML()}${essencesHTML()}<div class="panel"><h3 style="margin-top:0">Sections</h3>${[["Calculs", "Escalier, toit, béton, étagère, terrasse, vis, peinture, eau de pluie, solaire, pompe, câble 12 V, goutte-à-goutte, bois de chauffage, potager…"], ["Jardinage", "Potager, calendrier, arbres fruitiers"], ["Forge & fonte", "Fondoir, moulage au sable, couteau de lime, étain"], ["Recyclage", "Verre, carton, plastique, pneus, palettes"], ["Outils", "Fabriquer ses outils d'atelier"], ["Entretien écolo", "Lessives (liquide, poudre, cendre, lierre), vaisselle, four, WC, sols, meubles, savon, shampoing, eaux grises… faits maison et compatibles fosse septique et phyto-épuration"], ["Autonomie", "Guide « par où commencer », eau de pluie, pompe, arrosage, solaire et batteries, bois de chauffage, serre, conservation, toilettes sèches"], ["Luminaires", "Lampes faites maison : suspensions, abat-jour (patrons), pieds, appliques, kit électrique à acheter, ampoules"], ["Électronique", "" + (window.ELEC || []).filter((e) => e.code).length + " montages avec leur programme : LED, météo, arrosage, pompe, batterie solaire, Linky, serre, alarme gel, poulailler…"], ["Van & tiny house", "Lit et cuisine de van, banquette convertible, électricité 12 V, eau et gaz, tiny house"], ["Métal", "Pieds épingle, piètements, table de soudure, brasero, souder, cintrer, finitions"], ["Techniques", "Machines (défonceuse, scie sur table, tour…), fraises, assemblages, finitions maison (huile de lin, cire, brou de noix, lasure), essences, cintrage, placage"], ["Tournage", "Plus de 75 objets, des perles aux plateaux de guéridon, avec la taille de tour nécessaire"]].map(([f, d]) => `<button class="btn sec secbtn" data-sec="${esc(f)}"><b>${esc(f)}</b><br><span class="muted">${esc(d)}</span></button>`).join("")}</div>`;
    h += `<div class="panel"><h3 style="margin-top:0">Bois de palette</h3><ol>${PAL.PREPA.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><p class="muted">Marquages : HT (thermique) = oui · DH = oui · MB (bromure de méthyle) = non · palette tachée ou sans marquage = non pour l'intérieur et le potager.</p></div>`;
    h += `<div class="panel"><h3 style="margin-top:0">Bois du commerce</h3><ul><li>Choisir des planches droites, sans fente ni gros nœud ; les laisser 48 h dans la pièce avant de travailler.</li><li>Sections courantes : planches 18/22/27 mm en 95 ou 145 de large, tasseaux 27×40 / 45×45, carrelets 70×70, chevrons 63×75, longueurs 2,4 m.</li><li>Extérieur : bois classe 3 (douglas, mélèze) ou 4 (autoclave), vis inox A2.</li><li>Faire découper les panneaux en magasin selon le plan de découpe.</li></ul></div>`;
    h += `<div class="panel"><h3 style="margin-top:0">Métal (débutant)</h3><ul><li>Tubes carrés acier 20/30/40 mm (épaisseur 1,5–2 mm) en 1 ou 2 m, cornières, fers plats.</li><li>Coupe : scie à ruban métal ou disqueuse disque 1 mm, toujours ébavurer.</li><li>Assemblage : soudure MIG sans gaz (le plus simple), ou sans soudure avec équerres, boulons, raccords pour tube.</li><li>Finition : dégraisser, apprêt antirouille, peinture ; ou thermolaquage.</li></ul></div>`;
    h += `<div class="panel"><h3 style="margin-top:0">Résine époxy</h3><ul><li>Faible épaisseur (≤ 10 mm) pour dessous de verre et revêtements ; coulée épaisse (2 à 5 cm par coulée) pour rivières et blocs.</li><li>Respecter le ratio A/B au gramme près, mélanger 3 min, 20–25 °C.</li><li>Bois parfaitement sec et scellé avant la coulée.</li><li>Gants nitrile, masque A2-P2, ventilation.</li></ul></div>`;
    h += `<div class="panel"><h3 style="margin-top:0">Tournage</h3><p>Les projets de tournage sont dans le Catalogue (filtre « Tournage ») : plans cotés, gabarits 1:1, et pour les objets paramétriques la taille de tour nécessaire (hauteur de pointe, entre-pointes, puissance) comparée à ton tour.</p></div>`;
    $app.innerHTML = h;
    bindLiens(); document.querySelectorAll("[data-pc]").forEach((c) => c.onchange = () => { const d = store.get("ac_parcours", []).filter((x) => x !== c.dataset.pc); if (c.checked) d.push(c.dataset.pc); store.set("ac_parcours", d); const y = window.scrollY; renderGuides(); window.scrollTo(0, y); });
    document.querySelectorAll("[data-sec]").forEach((b) => b.onclick = () => { S.view = "catalogue"; S.filtre = b.dataset.sec; S.q = ""; S.sel = null; render(); window.scrollTo(0, 0); });
  }

  // ---------- machines nécessaires ----------
  function machinesHTML(r) {
    const bs = MA.besoins(r), a = MA.load(), et = MA.etat(bs), nm = (i) => (MA.M[i] ? MA.M[i].nom : i);
    let h = `<h3>Machines et outils nécessaires</h3>` + (et ? `<p class="muted">Comparé à ton atelier : ${et.ok.length} disponible(s), ${et.manque.length} manquant(s).</p>` : `<p class="muted noprint">Indique tes machines dans Réglages → Mon atelier : l'appli te dira ce qui te manque.</p>`);
    h += `<ul>${bs.map((b) => { const ok = a && b.ids.some((i) => a.have.includes(i)); return `<li>${a ? (ok ? '<b class="ok">✓</b> ' : b.opt ? '<b class="muted">–</b> ' : '<b class="ko">✗</b> ') : ""}<b>${esc(b.ids.map(nm).join(" ou "))}</b> : ${esc(b.why)}${b.opt ? ' <span class="muted">(facultatif / il existe une autre façon)</span>' : ""}</li>`; }).join("")}</ul>`;
    if (et && et.bloquant.length) h += `<div class="lim">Il te manque : ${esc(et.bloquant.map((b) => b.ids.map(nm).join(" ou ")).join(" ; "))}. Solutions : découpe en magasin, emprunt / location, fablab ou ressourcerie, ou demande une version adaptée à tes outils dans l'onglet Créer (bouton « Personnaliser »).</div>`;
    { const SE = MA.SECU || {}, need = [...new Set(bs.filter((b) => !b.opt).flatMap((b) => b.ids).filter((i) => SE[i]))]; if (need.length) h += `<h3>Sécurité</h3>` + need.map((i) => `<details><summary><b>${esc(nm(i))}</b></summary><ul>${SE[i].map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>`).join(""); }
    const id = MA.idees(r); if (id.length) h += `<h3>${et ? "Avec tes machines, tu peux aussi" : "Pour aller plus loin (selon tes machines)"}</h3><ul>${id.map((x) => `<li><b>${esc(nm(x[0]))} :</b> ${esc(x[1])}</li>`).join("")}</ul>`;
    return h;
  }
  // ---------- tournage paramétrique ----------
  const GEN_T = { plateau: ["Ébauche : disque débité à la scie à ruban, centre marqué, fil en travers, moelle exclue (elle fend).", "Fixer le dessus sur un plateau à vis ou la vis à bois du mandrin ; tourner l'extérieur (ou le dessous) et un tenon pour le mandrin.", "Retourner : tenon serré dans le mandrin ; dresser et creuser / profiler le dessus.", "Ponçage sur le tour (120 → 320) à vitesse modérée, puis finition.", "Enlever le tenon : mandrin à grandes mâchoires ou plateau de friction + contre-pointe, puis finir le dessous à la main."],
    creux: ["Ébauche fil en long entre pointes : arrondir, faire un tenon à un bout.", "Tenon serré au mandrin, dresser le bout, percer l'axe à la profondeur voulue (Forstner ou foret par la contre-pointe).", "Creuser du centre vers l'extérieur, petites passes ; contrôler l'épaisseur régulièrement.", "Profiler l'extérieur, poncer, finir sur le tour ; séparer à l'outil à tronçonner, finir le fond."],
    axial: ["Marquer les centres (diagonales), entraîneur côté poupée fixe, pointe tournante côté contre-pointe.", "Arrondir à la gouge à dégrossir, reporter les cotes au compas et au bédane (planchette de report pour une série).", "Profiler gorges, boudins, galbes (gouge à profiler, plane), en vérifiant avec le gabarit.", "Poncer, finir sur le tour, couper les bouts (scie), poncer les extrémités."] };
  function tour2Fiche(r, ck, t) {
    const it = r.it, a = MA && MA.load(), nm = (i) => (MA && MA.M[i] ? MA.M[i].nom : i);
    let h = `<div class="muted">Tournage · ${esc(it.sous)} · ${ETOILES(etoilesDe(it.niveau))} ${esc(it.niveau)}</div><h2>${esc(it.titre)}</h2><p class="lead">${esc(it.usage)}</p>`;
    h += `<div class="kpi"><div><b>Ø ${r.D}</b><span>mm</span></div><div><b>${r.L}</b><span>${it.type === "axial" ? "longueur" : "hauteur / épaisseur"} (mm)</span></div><div><b>${r.kg} kg</b><span>ébauche</span></div></div>`;
    if (ck) { h += `<h3>Faisable sur ton tour ?</h3><div class="tw"><table><tr><th></th><th>Nécessaire</th><th>Ton tour</th><th></th></tr>${ck.lignes.map((l) => `<tr><td>${l[0]}</td><td>${l[0].startsWith("Puissance") ? "≈ " + l[1] + " W" : "≥ " + l[1] + " mm"}</td><td>${l[2]}${l[0].startsWith("Puissance") ? " W" : " mm"}</td><td>${l[3] ? '<b class="ok">✓</b>' : '<b class="ko">✗</b>'}</td></tr>`).join("")}</table></div>`;
      if (!ck.ok) { const dmax = 2 * (t.hp - 15), lmax = t.ep - (it.type === "axial" ? 30 : 120); h += `<div class="lim">Trop grand pour ton tour. Avec ton tour : ${it.type === "axial" ? `longueur maxi ≈ ${lmax} mm, ` : ""}diamètre maxi ≈ ${it.type === "axial" && r.carre ? R(dmax / Math.SQRT2) + " mm de section carrée" : dmax + " mm"}. Réduis les dimensions ci-contre, ou : tournage extérieur / tête pivotante si ton tour le permet, pièce en 2 parties assemblées, ou (pour un plateau) défonceuse montée sur compas.</div>`; }
      else h += `<div class="note">Ça passe sur ton tour.${t.w < r.need.w * 0.8 ? " Moteur un peu juste : passes légères, vitesse basse." : ""}</div>`;
      if (t.vmin && t.vmin > r.rpm[0]) h += `<div class="warn">Ton tour démarre à ${t.vmin} tr/min : c'est trop rapide pour démarrer une ébauche de Ø ${r.Dc} (conseillé ≤ ${r.rpm[0]} tr/min). Équilibre parfaitement l'ébauche, ou réduis le diamètre.</div>`; }
    else h += `<div class="note">Tour nécessaire : hauteur de pointe ≥ <b>${r.need.hp} mm</b> (Ø ${2 * r.need.hp} au-dessus du banc), entre-pointes ≥ <b>${r.need.ep} mm</b>, ≈ ${r.need.w} W. <span class="noprint">Indique ton tour dans Réglages → Mon atelier pour la vérification automatique.</span></div>`;
    r.notes.forEach((n) => { h += `<div class="note">${esc(n)}</div>`; });
    h += `<h3>Plan coté</h3><div class="tplan">${T2.draw(r)}</div>`;
    h += `<div class="tw"><table><tr><td style="width:130px"><b>Bois</b></td><td>${esc(it.bois)}</td></tr><tr><td><b>Ébauche</b></td><td>${esc(r.eb.txt)}</td></tr><tr><td><b>Fixation</b></td><td>${{ plateau: "Plateau à vis / vis à bois, puis mandrin 4 mors (tenon)", creux: "Entre pointes pour l'ébauche, puis mandrin 4 mors", axial: "Entre pointes (entraîneur + pointe tournante)" }[it.type]}</td></tr><tr><td><b>Vitesse</b></td><td>${r.rpm[0] === r.rpm[1] ? r.rpm[0] : r.rpm[0] + " (ébauche) → " + r.rpm[1] + " (finition)"} tr/min — moins si ça vibre</td></tr></table></div>`;
    h += `<h3>Outils</h3><ul>${r.outils.map((i) => `<li>${a ? (a.have.includes(i) ? '<b class="ok">✓</b> ' : '<b class="ko">✗</b> ') : ""}${esc(nm(i))}</li>`).join("")}<li>Compas d'extérieur / pied à coulisse, abrasifs 120 → 400</li></ul>`;
    if (it.extra && it.extra.length) h += `<h3>Fournitures</h3><ul>${it.extra.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    h += `<h3>Étapes</h3><ol>${GEN_T[it.type].concat(it.etapes ? it.etapes(r.p) : []).map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`;
    h += `<div class="note"><b>Finition :</b> ${/Cuisine|Enfants/.test(it.sous) ? "huile alimentaire (lin crue, noix) ou cire d'abeille ; rien pour les jouets de bébé" : "huile dure, huile-cire ou vernis ; lustrage sur le tour (cire en pain)"}.</div>`;
    h += `<div class="warn"><b>Sécurité :</b> visière complète, ébauche saine (pas de fente), tourner à la main avant d'allumer, démarrer à la vitesse la plus basse, se placer hors de l'axe.</div>`;
    if (r.L <= 1500 && r.D <= 900) h += `<h3>Gabarit du profil (échelle 1)</h3><p class="muted">Dans le PDF, imprimé à taille réelle (découpé en pages si besoin). Imprimer à 100 %, coller sur du carton, découper : gabarit de contrôle pendant le tournage.</p><div class="tplan" data-mm="1">${patronSVG(T2.gabarit(r), it.titre)}</div>`;
    return h;
  }
  function renderTour2() {
    const it = T2.IT.find((x) => x.id === S.sel.id), go = () => { const r = T2.calc(it.id, S.params), a = MA && MA.load(), t = a && a.tour; $("#fiche").innerHTML = tour2Fiche(r, T2.check(r, t), t); };
    const p = T2.norm(it, S.params);
    $app.innerHTML = `<button class="back">← Catalogue</button><div class="det"><div><div class="panel"><h3 style="margin-top:0">Dimensions</h3>${it.params.map((d) => `<div class="param"><label>${esc(d.label)} (mm)</label><div class="row"><input type="range" min="${d.min}" max="${d.max}" step="${d.max - d.min > 300 ? 10 : 1}" value="${p[d.id]}" data-tp="${d.id}"><input type="number" inputmode="numeric" min="${d.min}" max="${d.max}" value="${p[d.id]}" data-tn="${d.id}"></div></div>`).join("")}</div><div class="btns"><button class="btn" id="pdf">PDF (plan + gabarit 1:1)</button><button class="btn sec" id="svgdl">Gabarit SVG</button><button class="btn sec" id="a4t2">Gabarit 1:1 en A4</button><button class="btn sec" id="save2">Enregistrer dans mes projets</button><button class="btn sec" id="modeAt">Mode atelier</button></div><div id="msg" class="muted"></div>${persoHTML()}</div><div class="panel" id="fiche"></div></div>`;
    go();
    $(".back").onclick = () => { S.sel = null; render(); };
    const set = (id, v) => { S.params[id] = Number(v); document.querySelectorAll(`[data-tp="${id}"],[data-tn="${id}"]`).forEach((x) => { if (x !== document.activeElement) x.value = v; }); go(); };
    document.querySelectorAll("[data-tp]").forEach((i) => i.oninput = () => set(i.dataset.tp, i.value));
    document.querySelectorAll("[data-tn]").forEach((i) => i.onchange = () => set(i.dataset.tn, i.value));
    $("#pdf").onclick = () => PDFX.exportPDF(it.titre, $("#fiche"), $("#msg"));
    $("#a4t2").onclick = () => { const r = T2.calc(it.id, S.params); PDFX.tuiles(patronSVG(T2.gabarit(r), it.titre), it.titre, $("#msg")); };
    $("#svgdl").onclick = () => { const r = T2.calc(it.id, S.params); dlFile(it.titre.split(" (")[0].replace(/[^\wÀ-ÿ -]/g, "").trim().replace(/\s+/g, "_") + "_gabarit.svg", '<?xml version="1.0" encoding="UTF-8"?>\n' + patronSVG(T2.gabarit(r), it.titre), "image/svg+xml", $("#msg")); };
    bindPerso(it.titre, it.usage);
    $("#modeAt").onclick = () => { const r = T2.calc(it.id, S.params); modeAtelier(it.titre, [{ t: "Ébauche et outils", items: [r.eb.txt].concat(r.outils.map((i) => (MA && MA.M[i] ? MA.M[i].nom : i))) }, { t: "Étapes", items: GEN_T[it.type].concat(it.etapes ? it.etapes(r.p) : []) }], "tour2:" + it.id + ":" + JSON.stringify(r.p)); };
    $("#save2").onclick = () => saveProjet({ type: "tour2", src: "tour2", id: it.id, params: Object.assign({}, T2.norm(it, S.params)), titre: it.titre }, $("#msg"));
  }
  // ---------- mon atelier ----------
  function atelierHTML() {
    const a = MA.load() || { have: [], tour: Object.assign({}, MA.DEF_TOUR) };
    return `<div class="panel" id="atelier"><h3 style="margin-top:0">Mon atelier</h3><p class="muted">Coche ce que tu as : chaque fiche te dira ce qui te manque et ce que tu peux faire de plus, et le catalogue peut n'afficher que ce qui est faisable.</p>${MA.GROUPES.map((g) => `<h4>${esc(g)}</h4>${MA.LIST.filter((m) => m[2] === g).map((m) => `<label style="display:block;margin:4px 0"><input type="checkbox" data-mach="${m[0]}" ${a.have.includes(m[0]) ? "checked" : ""}> <b>${esc(m[1])}</b> <span class="muted">— ${esc(m[3])}</span></label>`).join("")}`).join("")}
      <div class="btns"><button class="btn sec" id="atStat">Ce que mon atelier débloque · quelle machine acheter ensuite</button></div><div id="atRes"></div>
      <h4>Mon tour à bois</h4><div class="sform"><label style="font-size:12.5px">Hauteur de pointe (mm)</label><label style="font-size:12.5px">Entre-pointes (mm)</label><input inputmode="numeric" data-tour="hp" value="${a.tour.hp}"><input inputmode="numeric" data-tour="ep" value="${a.tour.ep}"><label style="font-size:12.5px">Puissance (W)</label><label style="font-size:12.5px">Vitesse mini (tr/min)</label><input inputmode="numeric" data-tour="w" value="${a.tour.w}"><input inputmode="numeric" data-tour="vmin" value="${a.tour.vmin}"></div>
      <p class="muted">Hauteur de pointe = distance de l'axe au banc (la moitié du « diamètre admissible » annoncé). Entre-pointes = longueur maxi entre les 2 pointes.</p><div id="amsg" class="muted"></div></div>`;
  }
  function bindAtelier() {
    const saveA = () => { const a = MA.load() || { have: [], tour: Object.assign({}, MA.DEF_TOUR) }; a.have = [...document.querySelectorAll("[data-mach]")].filter((x) => x.checked).map((x) => x.dataset.mach); document.querySelectorAll("[data-tour]").forEach((x) => { const v = Number(x.value); if (v > 0) a.tour[x.dataset.tour] = v; }); MA.save(a); $("#amsg").textContent = `Enregistré : ${a.have.length} machine(s), tour Ø ${2 * a.tour.hp} mm × ${a.tour.ep} mm.`; };
    document.querySelectorAll("[data-mach]").forEach((x) => x.onchange = saveA);
    $("#atStat").onclick = () => { const el = $("#atRes"); el.innerHTML = `<p><span class="spin"></span>Calcul sur tout le catalogue…</p>`; setTimeout(() => {
      const a = MA.load() || { have: [] }, has = (i) => a.have.includes(i), nm = (i) => (MA.M[i] ? MA.M[i].nom : i), parM = new Map(), gain = new Map(); let ok = 0, tot = 0;
      CAT.forEach((c) => { if (c.src !== "com") return; let bs; try { const r = COM.calc(c.id, {}); r.g = r.g || c.g; bs = MA.besoins(r).filter((b) => !b.opt); } catch (e) { return; } tot++;
        const bloq = bs.filter((b) => !b.ids.some(has)); if (!bloq.length) { ok++; new Set(bs.flatMap((b) => b.ids.filter(has))).forEach((i) => parM.set(i, (parM.get(i) || 0) + 1)); }
        else if (bloq.length === 1) bloq[0].ids.forEach((i) => gain.set(i, (gain.get(i) || 0) + 1)); });
      const top = [...gain].sort((x, y) => y[1] - x[1]).slice(0, 8), mes = [...parM].sort((x, y) => y[1] - x[1]);
      el.innerHTML = `<div class="note"><b>Tu peux fabriquer ${ok} modèles sur ${tot}</b> avec ce que tu as coché.</div>` + (mes.length ? `<h4>Ce que chaque machine te sert</h4><ul>${mes.map(([i, n]) => `<li><b>${esc(nm(i))}</b> : utile pour ${n} modèle(s) faisables</li>`).join("")}</ul>` : "") + (top.length ? `<h4>À acheter en priorité</h4><ol>${top.map(([i, n]) => `<li><b>${esc(nm(i))}</b> débloquerait <b>${n}</b> modèle(s) de plus</li>`).join("")}</ol><p class="muted">Calcul : modèles auxquels il ne manque qu'un seul outil. Location, fablab ou découpe en magasin sont aussi des solutions.</p>` : `<p class="ok">Rien ne bloque : ton atelier couvre tout le catalogue.</p>`); }, 30); }; document.querySelectorAll("[data-tour]").forEach((x) => x.onchange = saveA);
  }
  // ---------- réglages ----------
  function renderConfig() {
    if (!window.CONFIG) { $app.innerHTML = "<p>Module configurateur absent.</p>"; return; }
    CONFIG.render($app, { esc, toast, store, saveProjet, ouvrir: (src, id) => { const it = CAT.find((c) => c.src === src && c.id === id); if (!it) { toast("Pas dans cette version de l'appli."); return; } S.view = "catalogue"; S.sel = it; S.params = defaultsFor(it, S.filtre); S.retourVue = "config"; render(); window.scrollTo(0, 0); } });
  }
  // ---------- donner l'appli à quelqu'un : liens, QR codes à scanner, envoi du lien ----------
  const LIENS = () => { const M = window.MAJ || {}; return { apk: M.APK || "https://github.com/Oodadou/atelier-createur-apk/releases/download/apk/Atelier-Createur.apk", site: M.SITE || "https://oodadou.github.io/atelier-createur-apk/" }; };
  function qrSVG(txt) { try { const q = window.qrcode(0, "M"); q.addData(txt, "Byte"); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return ""; } }
  async function copierTexte(txt) {
    try { await navigator.clipboard.writeText(txt); return true; } catch (e) { /* on tente l'ancienne méthode */ }
    const ta = document.createElement("textarea"); ta.value = txt; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e2) { /* rien */ } ta.remove(); return ok;
  }
  // ---------- Mes appareils connectés : dernier état de chaque montage, lu sur ntfy.sh (de partout, sans compte) ----------
  // chaque appareil envoie son état sous un nom secret (APPLI_SUJET) ; l'appli lit les messages des 12 dernières heures
  const sujetOK = (t) => /^[A-Za-z0-9_-]{6,64}$/.test(String(t || ""));
  const nomCourt = (t) => String(t || "").split(" (")[0].split(" : ")[0].trim().slice(0, 50);
  function appareilAjoute(sujet, kit, nom) {
    if (!sujetOK(sujet)) return false;
    const L = store.get("ac_appareils", []); if (L.some((a) => a.sujet === sujet)) return false;
    L.push({ sujet, kit: kit || "", nom: nomCourt(nom) || "Appareil", ajoute: Date.now() }); store.set("ac_appareils", L); return true;
  }
  // texte reçu d'un appareil : seules <b>, <i> et <br> restent, tout le reste est affiché comme du texte
  function htmlAppareil(h) {
    const s = String(h == null ? "" : h).slice(0, 3000).replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, "").replace(/<(?!\/?(?:b|i)>|br\s*\/?>)[^>]*>/gi, " ");
    return esc(s).replace(/&lt;(\/?)(b|i)&gt;/gi, "<$1$2>").replace(/&lt;br\s*\/?&gt;/gi, "<br>");
  }
  // dernière adresse vue d'un appareil (d'après son nom secret) : fiche du montage, réglages réseau (elec_kit.js)
  window.APPAREIL_VU = (p) => { const a = p && p.appli ? store.get("ac_appareils", []).find((x) => x.sujet === p.appli) : null; return a && a.ip && ipLocale(String(a.ip)) ? String(a.ip) : ""; };
  const ipLocale = (ip) => /^(192\.168|10)\.\d{1,3}\.\d{1,3}(\.\d{1,3})?$/.test(ip) && ip.split(".").length === 4 || /^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(ip);
  function ilYa(t) { const m = Math.max(0, Math.round((Date.now() / 1000 - t) / 60)); return m < 1 ? "à l'instant" : m < 60 ? "il y a " + m + " min" : m < 1440 ? "il y a " + Math.floor(m / 60) + " h" + (m % 60 >= 10 && m < 600 ? " " + String(m % 60).padStart(2, "0") : "") : "il y a plus d'un jour"; }
  const APP = { msgs: {}, maj: 0, err: "", enCours: false };
  async function lireAppareils() {
    const L = store.get("ac_appareils", []).filter((a) => sujetOK(a.sujet)); if (!L.length || APP.enCours) return;
    APP.enCours = true; APP.err = "";
    try {
      const r = await fetch("https://ntfy.sh/" + L.map((a) => a.sujet).join(",") + "/json?poll=1&since=12h", { cache: "no-store" });
      if (!r.ok) throw new Error(r.status === 429 ? "ntfy.sh limite les demandes : réessaie dans une minute." : "ntfy.sh a répondu " + r.status + ".");
      const m = {};
      String(await r.text()).split("\n").forEach((l) => { if (!l.trim()) return; let j; try { j = JSON.parse(l); } catch (e) { return; }
        if (j.event !== "message" || !j.topic) return; if (!m[j.topic] || j.time >= m[j.topic].time) m[j.topic] = j; });
      APP.msgs = m; APP.maj = Date.now();
      const L0 = store.get("ac_appareils", []); let ch = false;   // dernière adresse vue de chaque appareil (montrée aussi dans sa fiche)
      L0.forEach((a) => { const j = m[a.sujet]; if (!j) return; let d; try { d = JSON.parse(j.message); } catch (e) { return; }
        const ip = d && ipLocale(String(d.ip || "")) ? d.ip : "", n = d && /^[a-z0-9-]{1,24}$/.test(String(d.n || "")) ? d.n : "";
        if (ip && (a.ip !== ip || (n && a.n !== n))) { a.ip = ip; if (n) a.n = n; a.ipT = j.time; ch = true; } });
      if (ch) store.set("ac_appareils", L0);
    } catch (e) { APP.err = /fetch|network|Failed/i.test(e.message) ? "Pas de connexion internet (ou ntfy.sh injoignable)." : e.message; }
    APP.enCours = false;
  }
  function carteAppareil(a, i) {
    const m = APP.msgs[a.sujet], K = window.KIT && KIT.KITS[a.kit], env = Number(((store.get("ac_kits", {})[a.kit]) || {}).envApp) || 30;
    let d = null; if (m) { try { d = JSON.parse(m.message); } catch (e) { d = { e: m.message }; } if (!d || typeof d !== "object") d = { e: String(m.message || "") }; }
    const vieux = m && Date.now() / 1000 - m.time > Math.max(2 * env, 30) * 60 + 600;
    let h = `<div class="panel ap" data-ap="${i}"><div class="ap-t"><b>${esc(a.nom)}</b> <span class="muted" style="font-size:13px">${m ? esc(ilYa(m.time)) : ""}</span></div>`;
    if (!m) h += `<p class="muted" style="margin:6px 0">${APP.maj ? "Pas encore de nouvelles. Téléverse son programme (avec ton Wi-Fi), puis attends 1 à 2 min. Les messages restent 12 h sur ntfy.sh : un appareil éteint depuis plus longtemps n'apparaît plus." : "Lecture…"}</p>`;
    else { h += `<div class="ap-e">${htmlAppareil(d.e)}</div>`; if (vieux) h += `<p class="ko" style="margin:6px 0;font-size:13.5px">Pas de nouvelles depuis ${esc(ilYa(m.time).replace("il y a ", ""))} : appareil éteint, Wi-Fi ou internet coupé ?</p>`; }
    const ip = d && ipLocale(String(d.ip || "")) ? d.ip : "";
    const nr = d && /^[a-z0-9-]{1,24}$/.test(String(d.n || "")) ? d.n : "";
    if (ip) h += `<p class="ap-adr">🌐 Page de l'appareil (chez toi, sur ton Wi-Fi) : <a href="http://${esc(ip)}" target="_blank" rel="noopener">http://${esc(ip)}</a>${nr ? ` · <a href="http://${esc(nr)}.local" target="_blank" rel="noopener">http://${esc(nr)}.local</a>` : ""}</p>`;
    h += `<div class="ap-b noprint">${K ? `<a href="#" data-apmont="${i}">Le montage</a> · ` : ""}<a href="#" data-apren="${i}">Renommer</a> · <a href="#" data-apsup="${i}">Retirer</a></div></div>`;
    return h;
  }
  function renderAppareils() {
    const L = store.get("ac_appareils", []), env = (a) => Number(((store.get("ac_kits", {})[a.kit]) || {}).envApp) || 30;
    const parJour = L.reduce((n, a) => n + (env(a) > 0 ? Math.min(1440 / env(a), 48 * 4) : 0), 0);
    let h = `<h2>Mes appareils connectés</h2><p class="lead">Le dernier état de chaque montage connecté (station météo, serre, radar…), de partout : à la maison comme ailleurs. Il faut internet. Un montage s'ajoute tout seul ici quand tu copies ou télécharges son programme.</p>`;
    h += `<div class="panel noprint" style="background:#eef6ff"><b>📶 Appareils Bluetooth</b> (pH-mètre de poche, humidimètre à bois) : ils se lisent de près, sans internet. <a href="#" id="apBle">Ouvrir l'écran Bluetooth</a></div>`;
    h += `<div class="btns noprint"><button class="btn" id="apMaj">↻ Actualiser</button><span id="apInfo" class="muted" style="align-self:center;font-size:13px"></span></div><div id="apListe"></div>`;
    h += `<details class="panel noprint"><summary><b>Ajouter un appareil à la main</b></summary><p class="muted" style="font-size:13.5px">Pour un appareil programmé depuis un autre téléphone ou ordinateur : son nom secret est la valeur de <code>APPLI_SUJET</code>, en tête du bloc « RÉGLAGES : écran Mes appareils » de son programme.</p><div class="sform"><label>Nom secret (APPLI_SUJET)</label><input id="apSuj" type="text" maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ex. meteo-k3x9p2m7qd"><label>Nom affiché</label><input id="apNom" type="text" maxlength="60" placeholder="ex. Station météo du jardin"></div><div class="btns"><button class="btn sec" id="apAjout">Ajouter</button></div><p id="apMsg" class="muted"></p></details>`;
    h += `<div class="note" style="font-size:13.5px"><b>Comment ça marche</b> : chaque appareil envoie son état à ntfy.sh (service gratuit, sans compte) sous un nom secret tiré au hasard ; l'appli lit le dernier message. Le nom secret est la seule clé : ne le partage pas. Les messages restent 12 h sur ntfy.sh.<br>ntfy gratuit : 250 messages par jour pour toute la maison (même adresse internet), alertes comprises.${L.length ? ` Tes appareils : ≈ ${Math.round(parJour)} envois par jour au plus.${parJour > 200 ? ` <b class="ko">C'est trop près de la limite : espace les envois (⚙️ Réglages du programme de chaque montage, « Envoyer son état à l'appli toutes les… »), sinon les alertes risquent d'être bloquées.</b>` : ""}` : ""}</div>`;
    $app.innerHTML = `<div class="panel" id="fiche">${h}</div>`;
    const liste = () => { const el = $("#apListe"); if (!el) return; const L2 = store.get("ac_appareils", []);
      el.innerHTML = L2.length ? L2.map(carteAppareil).join("") : `<div class="panel"><p style="margin:0">Aucun appareil pour l'instant. Ouvre un montage connecté (Catalogue › Électronique, par exemple la station météo niveau Pro), règle-le, puis copie son programme : il apparaîtra ici.</p></div>`;
      const inf = $("#apInfo"); if (inf) inf.textContent = APP.err ? APP.err : APP.maj ? "Lu " + ilYa(APP.maj / 1000) : "";
      if (inf) inf.classList.toggle("ko", !!APP.err);
      el.querySelectorAll("[data-apmont]").forEach((b) => b.onclick = (ev) => { ev.preventDefault(); const a = L2[Number(b.dataset.apmont)], c = CAT.find((x) => x.src === "elec" && x.id === a.kit); if (!c) return; S.view = "catalogue"; S.sel = c; S.params = {}; render(); window.scrollTo(0, 0); });
      el.querySelectorAll("[data-apren]").forEach((b) => b.onclick = (ev) => { ev.preventDefault(); const i = Number(b.dataset.apren), box = b.closest(".ap"), t = box.querySelector(".ap-t");
        t.innerHTML = `<input type="text" maxlength="60" value="${esc(L2[i].nom)}" style="width:60%"> <button class="btn sec" type="button">OK</button>`; const inp = t.querySelector("input"); inp.focus();
        const ok = () => { const L3 = store.get("ac_appareils", []); if (L3[i]) { L3[i].nom = (inp.value || "").trim().slice(0, 60) || L3[i].nom; store.set("ac_appareils", L3); } liste(); };
        t.querySelector("button").onclick = ok; inp.onkeydown = (k) => { if (k.key === "Enter") ok(); }; });
      el.querySelectorAll("[data-apsup]").forEach((b) => b.onclick = (ev) => { ev.preventDefault(); if (!b.dataset.sur) { b.dataset.sur = "1"; b.textContent = "Confirmer le retrait"; b.classList.add("ko"); return; }
        const L3 = store.get("ac_appareils", []); L3.splice(Number(b.dataset.apsup), 1); store.set("ac_appareils", L3); toast("Appareil retiré de la liste (il continue d'envoyer son état)", 3500); liste(); });
    };
    const lire = async () => { const b = $("#apMaj"); if (b) b.disabled = true; liste(); await lireAppareils(); if (b) b.disabled = false; liste(); };
    $("#apMaj").onclick = lire;
    $("#apBle").onclick = (ev) => { ev.preventDefault(); S.view = "ble"; render(); window.scrollTo(0, 0); };
    $("#apAjout").onclick = () => { const su = (($("#apSuj").value) || "").trim(), M = $("#apMsg");
      if (!sujetOK(su)) { M.textContent = "Nom secret : 6 à 64 lettres, chiffres, - ou _ (copie-le tel quel depuis le programme)."; return; }
      const k = (KIT.CONNECTES || []).find((id) => su.startsWith(id.replace(/^e_/, "").replace(/[^a-z0-9]/gi, "").slice(0, 20) + "-")) || "";
      if (!appareilAjoute(su, k, ($("#apNom").value || "").trim() || (k && nomCourt((((CAT.find((x) => x.src === "elec" && x.id === k) || {}).g) || {}).titre)) || "Appareil")) { M.textContent = "Cet appareil est déjà dans la liste."; return; }
      $("#apSuj").value = ""; $("#apNom").value = ""; M.textContent = "Ajouté."; lire(); };
    lire();
    clearInterval(APP.t); APP.t = setInterval(() => { if (S.view !== "appareils" || !$("#apListe") || document.hidden) { if (S.view !== "appareils") clearInterval(APP.t); return; } lire(); }, 60000);
  }
  // ---------- Appareil Bluetooth (9.42) : pH-mètre de poche, humidimètre à bois (mesures en direct, carnet, séchage par pesée) ----------
  const BL = { cx: null, nom: "", v: {}, info: {}, err: "", t: 0, app: "" };
  const ESS_BOIS = ["Chêne", "Hêtre", "Frêne (≈ chêne)", "Châtaignier (≈ chêne)", "Charme (≈ hêtre)", "Érable (≈ hêtre)", "Merisier (≈ hêtre)", "Noyer (≈ hêtre)", "Bouleau", "Aulne", "Peuplier (≈ aulne)", "Pin sylvestre", "Pin maritime", "Épicéa, sapin", "Mélèze, douglas", "Bois de palette (≈ épicéa)"];
  const USAGES_PH = ["Général", "Piscine", "Terre (1:5)", "Moût de fruits", "Eau, aquarium", "Hydroponie"], USAGES_BOIS = ["Bois de chauffage", "Meuble, intérieur", "Extérieur, charpente", "Tournage"];
  const nbr = (x) => { const n = parseFloat(x); return isFinite(n) ? n : null; };
  const f1 = (x, d) => Number(x).toLocaleString("fr-FR", { minimumFractionDigits: d == null ? 1 : d, maximumFractionDigits: d == null ? 1 : d });
  // le même verdict que l'écran de l'appareil
  function verdictPh(p, u) {
    if (p == null) return "";
    switch (u) {
      case 1: return p < 6.9 ? "Trop acide : ajouter du pH+" : p < 7.1 ? "Bon, un peu bas" : p <= 7.4 ? "Idéal (7,1 à 7,4)" : p <= 7.7 ? "Bon, un peu haut" : "Trop haut : ajouter du pH−";
      case 2: return p < 5.5 ? "Terre très acide" : p < 6.5 ? "Terre acide (bruyère, myrtilles…)" : p <= 7.5 ? "Terre neutre (potager)" : "Terre calcaire";
      case 3: return p < 3.0 ? "Très acide" : p <= 3.5 ? "Bon pour fermenter" : p <= 4.0 ? "Un peu haut" : "Trop haut : acidifier le moût";
      case 4: return p < 6.5 ? "Eau acide" : p <= 7.5 ? "Eau neutre : bien" : p <= 8.3 ? "Eau calcaire" : "Eau très basique";
      case 5: return p < 5.5 ? "Trop acide" : p <= 6.5 ? "Idéal (5,5 à 6,5)" : "Trop haut";
      default: return p < 6.5 ? "Acide" : p <= 7.5 ? "Neutre" : "Basique";
    }
  }
  function verdictBois(h, u) {
    if (h == null) return "";
    switch (u) {
      case 1: return h < 8 ? "Très sec" : h <= 12 ? "Bon pour l'intérieur" : h <= 15 ? "Encore un peu humide" : "Trop humide : laisser sécher";
      case 2: return h < 12 ? "Sec" : h <= 18 ? "Bon pour l'extérieur" : h <= 22 ? "Limite" : "Trop humide";
      case 3: return h > 25 ? "Vert : ébaucher" : h > 15 ? "Mi-sec : ébaucher" : h >= 10 ? "Sec : finir au tour" : "Très sec";
      default: return h < 20 ? "Sec : bon à brûler" : h <= 25 ? "Presque : encore 2 à 6 mois" : "Vert : laisser sécher";
    }
  }
  function bleRecu(l, o) {
    if (o.app) BL.app = o.app;
    if (o.ph != null || o.mc != null || o.m != null) { BL.v = o; BL.t = Date.now(); } else BL.info = Object.assign({}, BL.info, o);
    if (S.view === "ble") { bleLive(); const c = $("#bleCtl"); if (c && c.dataset.app !== bleSig()) bleControles(); bleSechMaj(); }
  }
  const bleSig = () => (BL.app || "") + (BL.v && BL.v.m != null ? "+balance" : "");   // les commandes affichées dépendent de l'appareil
  async function bleConnecte() {
    BL.err = "";
    try {
      const cx = await BLEX.connecte({ onLigne: bleRecu, onFin: () => { BL.cx = null; BL.v = {}; if (S.view === "ble") renderBle(); else toast("Appareil Bluetooth déconnecté", 3000); } });
      BL.cx = cx; BL.nom = cx.nom; BL.v = {}; BL.info = {}; BL.app = /bois/i.test(cx.nom) ? "bois" : /ph/i.test(cx.nom) ? "ph" : "";
      try { await cx.envoie("?"); } catch (e) { /* l'appareil répondra à la prochaine mesure */ }
      toast("📶 Connecté à « " + cx.nom + " »", 2500);
    } catch (e) { const m = String((e && e.message) || e); BL.err = /cancel|annul|User cancelled|chosen/i.test(m) ? "" : "Connexion impossible : " + m; }
    if (S.view === "ble") renderBle();
  }
  async function bleCommande(t) { if (!BL.cx) return; try { await BL.cx.envoie(t); } catch (e) { toast("Commande non envoyée : " + (e.message || e), 3500); } }
  function bleLive() {
    const el = $("#bleLive"); if (!el) return; const v = BL.v, age = BL.t ? (Date.now() - BL.t) / 1000 : null;
    if (!BL.cx) { el.innerHTML = ""; return; }
    if (!BL.t) { el.innerHTML = `<p class="muted"><span class="spin"></span>En attente des mesures…</p>`; return; }
    let h = "";
    if (BL.app === "ph" || v.ph != null) { const p = nbr(v.ph), u = Number(v.u) || 0;
      h += `<div class="ble-v">${p == null ? "—" : f1(p, 2)}</div><div class="ble-u">pH · ${v.t && v.t !== "?" ? f1(nbr(v.t)) + " °C" : "température ?"} · ${v.st === "1" ? "stable" : "mesure en cours…"}</div><div class="ble-d">${esc(verdictPh(p, u))} <span class="muted">(${esc(USAGES_PH[u] || "")})</span></div>`; }
    else { const m = nbr(v.mc), u = Number(v.u) || 0, e = Number(v.e) || 0, r = nbr(v.r);
      h += `<div class="ble-v">${m == null ? "—" : m < 7 ? "&lt; 7 %" : m > 30 ? "&gt; 30 %" : f1(m) + " %"}</div><div class="ble-u">${m == null ? "Planter les pointes dans le bois" : "humidité du bois"} · ${esc(ESS_BOIS[e] || "")} · ${v.t ? f1(nbr(v.t)) + " °C" : ""}${r != null ? " · " + (r >= 1000 ? f1(r / 1000) + " GΩ" : f1(r, r < 10 ? 2 : 1) + " MΩ") : ""}${m != null ? " · " + (v.st === "1" ? "stable" : "mesure…") : ""}</div><div class="ble-d">${m == null ? "" : esc(verdictBois(m, u))} <span class="muted">(${esc(USAGES_BOIS[u] || "")})</span>${v.n && v.n !== "0" ? `<br>Moyenne de ${esc(v.n)} mesure(s) gardée(s) : <b>${f1(nbr(v.moy))} %</b>` : ""}</div>`;
      if (v.m != null) h += `<div class="ble-u" style="margin-top:6px">⚖ Balance : <b>${f1(nbr(v.m), 0)} g</b></div>`; }
    if (age > 5) h += `<p class="muted" style="font-size:13px">Dernière mesure il y a ${Math.round(age)} s (appareil trop loin ?)</p>`;
    el.innerHTML = h;
  }
  function bleControles() {
    const el = $("#bleCtl"); if (!el) return; el.dataset.app = bleSig();
    if (!BL.cx) { el.innerHTML = ""; return; }
    const v = BL.v; let h = "";
    if (BL.app === "ph") h += `<label>Usage <select id="bleU">${USAGES_PH.map((n, i) => `<option value="${i}" ${String(i) === String(v.u) ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>`;
    if (BL.app === "bois") h += `<label>Essence <select id="bleE">${ESS_BOIS.map((n, i) => `<option value="${i}" ${String(i) === String(v.e) ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label> <label>Usage <select id="bleU">${USAGES_BOIS.map((n, i) => `<option value="${i}" ${String(i) === String(v.u) ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>
      <div class="btns"><button class="btn sec" id="bleG">Garder cette mesure (moyenne)</button><button class="btn sec" id="bleZ">Moyenne à zéro</button></div>`;
    if (BL.app === "bois" && v.m != null) h += `<div class="btns"><button class="btn sec" id="bleT">⚖ Tarer (plateau vide)</button><input id="bleCg" type="number" min="50" max="5000" value="1000" style="width:90px;padding:8px"> g <button class="btn sec" id="bleC">Étalonner la balance</button></div>`;
    h += `<div class="sform" style="margin-top:8px"><label>Note pour le carnet (lieu, pièce, échantillon…)</label><input id="bleNote" maxlength="80" placeholder="ex. piscine, potager nord, plateau de chêne"></div><div class="btns"><button class="btn" id="bleNoter">📌 Noter ce relevé</button></div>`;
    el.innerHTML = h;
    const sel = (id, l) => { const s = $(id); if (s) s.onchange = () => bleCommande(l + s.value); };
    sel("#bleU", "U"); sel("#bleE", "E");
    if ($("#bleG")) $("#bleG").onclick = () => bleCommande("G");
    if ($("#bleZ")) $("#bleZ").onclick = () => bleCommande("Z");
    if ($("#bleT")) $("#bleT").onclick = () => bleCommande("T");
    if ($("#bleC")) $("#bleC").onclick = () => { const g = Number($("#bleCg").value); if (!(g >= 50)) { toast("Poids de référence : au moins 50 g", 3000); return; } bleCommande("C" + Math.round(g)); toast("Balance : étalonnée avec " + Math.round(g) + " g posés sur le plateau", 3500); };
    $("#bleNoter").onclick = () => { if (!BL.t) { toast("Pas encore de mesure", 2500); return; } const v2 = Object.assign({}, BL.v), note = ($("#bleNote").value || "").trim().slice(0, 80);
      const L = store.get("ac_ble_carnet", []); L.push({ t: Date.now(), app: BL.app || v2.app || "", nom: BL.nom, v: v2, note }); store.set("ac_ble_carnet", L.slice(-500)); $("#bleNote").value = ""; toast("📌 Relevé noté dans le carnet", 2500); bleCarnet(); };
  }
  const resumeReleve = (x) => { const v = x.v || {}; if (x.app === "ph" || v.ph != null) return "pH " + (v.ph || "?") + (v.t && v.t !== "?" ? " · " + v.t + " °C" : "") + " · " + (USAGES_PH[Number(v.u) || 0] || "");
    return (v.mc && v.mc !== "?" ? v.mc + " %" : "—") + " · " + (ESS_BOIS[Number(v.e) || 0] || "") + (v.t ? " · " + v.t + " °C" : "") + (v.moy ? " · moyenne " + v.moy + " % (n=" + v.n + ")" : "") + (v.m != null ? " · " + v.m + " g" : ""); };
  function bleCarnet() {
    const el = $("#bleCarnet"); if (!el) return; const L = store.get("ac_ble_carnet", []);
    el.innerHTML = L.length ? `<ul class="hist">${L.slice().reverse().slice(0, 40).map((x, k) => `<li><span class="muted">${esc(new Date(x.t).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }))}</span> · ${esc(resumeReleve(x))}${x.note ? " · <b>" + esc(x.note) + "</b>" : ""} <a href="#" data-bcs="${L.length - 1 - k}" title="Retirer">✕</a></li>`).join("")}</ul>${L.length > 40 ? `<p class="muted">… et ${L.length - 40} plus ancien(s) (dans le fichier CSV).</p>` : ""}<div class="btns"><button class="btn sec" id="bleCsv">Exporter le carnet (Excel, CSV)</button><button class="btn sec" id="bleVide">Tout effacer</button></div>`
      : `<p class="muted">Aucun relevé : connecte un appareil, puis « 📌 Noter ce relevé ».</p>`;
    el.querySelectorAll("[data-bcs]").forEach((a) => a.onclick = (ev) => { ev.preventDefault(); const L2 = store.get("ac_ble_carnet", []); L2.splice(Number(a.dataset.bcs), 1); store.set("ac_ble_carnet", L2); bleCarnet(); });
    if ($("#bleCsv")) $("#bleCsv").onclick = () => { const q = (s) => '"' + String(s == null ? "" : s).replace(/"/g, '""') + '"', L2 = store.get("ac_ble_carnet", []);
      const rows = [["Date", "Appareil", "pH", "Humidité (%)", "Moyenne (%)", "Essence", "Usage", "Température (°C)", "Résistance (MΩ)", "Poids (g)", "Note"]].concat(L2.map((x) => { const v = x.v || {}, ph = x.app === "ph" || v.ph != null;
        return [new Date(x.t).toLocaleString("fr-FR"), x.nom || x.app, ph ? String(v.ph || "").replace(".", ",") : "", ph ? "" : String(v.mc || "").replace(".", ","), String(v.moy || "").replace(".", ","), ph ? "" : ESS_BOIS[Number(v.e) || 0], (ph ? USAGES_PH : USAGES_BOIS)[Number(v.u) || 0] || "", String(v.t || "").replace(".", ","), String(v.r || "").replace(".", ","), String(v.m || "").replace(".", ","), x.note || ""]; }));
      dlFile("carnet_mesures_bluetooth.csv", "﻿" + rows.map((r) => r.map(q).join(";")).join("\r\n"), "text/csv", $("#bleMsg")); };
    if ($("#bleVide")) $("#bleVide").onclick = () => { const b = $("#bleVide"); if (!b.dataset.sur) { b.dataset.sur = "1"; b.textContent = "Confirmer : effacer tout le carnet"; b.classList.add("ko"); return; } store.set("ac_ble_carnet", []); bleCarnet(); };
  }
  // ---------- séchage par pesée : poids sec = poids de départ ÷ (1 + humidité de départ) ; humidité = poids ÷ poids sec − 1 ----------
  function sechageEtat(x) {
    const P = (x.pesees || []).slice().sort((a, b) => a.t - b.t), der = P[P.length - 1] || { t: x.t0, m: x.m0 }, msec = x.m0 / (1 + x.u0 / 100), u = (der.m / msec - 1) * 100;
    const avant = P.filter((q) => der.t - q.t >= 6.5 * 86400e3).slice(-1)[0] || (der.t - x.t0 >= 6.5 * 86400e3 ? { t: x.t0, m: x.m0 } : null);
    const sem = avant ? (avant.m - der.m) / avant.m * 100 / ((der.t - avant.t) / (7 * 86400e3)) : null;
    const etat = sem == null ? "suivi en cours (une semaine de pesées pour juger)" : sem < 0.5 && u <= 15 ? "✔ sèche à l'air : poids stable" + (u <= 12 ? ", prête pour l'intérieur" : "") : sem < 0.5 ? "poids presque stable, mais encore humide : à rentrer au sec (local chauffé)" : "sèche encore";
    return { der, u, sem, etat, sec: sem != null && sem < 0.5 && u <= 15 };
  }
  // à chaque mesure : poids sur les boutons « Peser », valeurs proposées pour une nouvelle pièce (sans toucher à ce qui est tapé)
  function bleSechMaj() {
    const el = $("#bleSechL"); if (!el) return; const m = BL.cx ? nbr(BL.v.m) : null, mc = BL.cx ? nbr(BL.v.mc) : null;
    if (el.dataset.bal !== String(m != null)) bleSechListe();
    else el.querySelectorAll("[data-spb]").forEach((b) => { b.textContent = "⚖ Peser (" + f1(m, 0) + " g)"; });
    const fM = $("#spM"), fU = $("#spU");
    if (fM && m != null && m > 0 && document.activeElement !== fM && (!fM.value || fM.dataset.auto)) { fM.value = Math.round(m); fM.dataset.auto = "1"; }
    if (fU && mc != null && mc > 0 && mc <= 30 && document.activeElement !== fU && (!fU.value || fU.dataset.auto)) { fU.value = mc; fU.dataset.auto = "1"; }
    const fE = $("#spEss"); if (fE && BL.cx && BL.v.e != null && !fE.dataset.choisi && ESS_BOIS[Number(BL.v.e)]) fE.value = String(Number(BL.v.e));
  }
  function bleSechListe() {
    const el = $("#bleSechL"); if (!el) return; const L = store.get("ac_sechage", []), m = BL.cx ? nbr(BL.v.m) : null, d = (t) => new Date(t).toLocaleDateString("fr-FR");
    el.dataset.bal = String(m != null);
    el.innerHTML = L.length ? L.map((x) => { const E = sechageEtat(x);
      return `<div class="panel" style="margin:6px 0"><b>${esc(x.nom)}</b> <span class="muted">· ${esc(ESS_BOIS[x.ess] || "")}</span><br><span style="font-size:14px">Départ le ${esc(d(x.t0))} : ${f1(x.m0, 0)} g à ${f1(x.u0)} % · dernière pesée le ${esc(d(E.der.t))} : <b>${f1(E.der.m, 0)} g</b> → humidité ≈ <b>${f1(E.u)} %</b>${E.sem != null ? ` · perte ${f1(E.sem, 2)} % par semaine` : ""}</span><br><span class="${E.sec ? "" : "muted"}" style="font-size:14px">${esc(E.etat)}</span>
        <div class="btns" style="margin-top:4px">${m != null ? `<button class="btn sec" data-spb="${esc(String(x.uid))}">⚖ Peser (${f1(m, 0)} g)</button>` : ""}<input type="number" min="1" step="1" data-spm="${esc(String(x.uid))}" placeholder="poids (g)" style="width:100px;padding:8px"><button class="btn sec" data-spa="${esc(String(x.uid))}">+ pesée</button><button class="btn sec" data-spx="${esc(String(x.uid))}">✕</button></div></div>`; }).join("")
      : `<p class="muted">Aucune pièce suivie. Ébauche de tournage, planche, plateau : pèse-la au départ (balance de l'humidimètre Pro, ou balance de cuisine), note son humidité, puis pèse-la chaque semaine.</p>`;
    const maj = (uid, f) => { const L2 = store.get("ac_sechage", []), x = L2.find((q) => String(q.uid) === String(uid)); if (!x) return; f(x); store.set("ac_sechage", L2); bleSechListe(); };
    const pese = (uid, g) => { if (!(g > 0)) { toast("Poids en grammes", 2500); return; } maj(uid, (x) => { x.pesees = (x.pesees || []).concat([{ t: Date.now(), m: Math.round(g * 10) / 10 }]).slice(-200); }); toast("⚖ Pesée notée", 2000); };
    el.querySelectorAll("[data-spb]").forEach((b) => b.onclick = () => pese(b.dataset.spb, nbr(BL.v.m)));
    el.querySelectorAll("[data-spa]").forEach((b) => b.onclick = () => { const i = el.querySelector(`[data-spm="${b.dataset.spa}"]`); pese(b.dataset.spa, nbr(i && i.value)); });
    el.querySelectorAll("[data-spx]").forEach((b) => b.onclick = () => { if (!b.dataset.sur) { b.dataset.sur = "1"; b.textContent = "Confirmer"; b.classList.add("ko"); return; } store.set("ac_sechage", store.get("ac_sechage", []).filter((q) => String(q.uid) !== b.dataset.spx)); bleSechListe(); });
  }
  function bleSechage() {
    const el = $("#bleSech"); if (!el) return; const m = BL.cx ? nbr(BL.v.m) : null, mc = BL.cx ? nbr(BL.v.mc) : null, okU = mc != null && mc > 0 && mc <= 30, okM = m != null && m > 0;
    el.innerHTML = `<div id="bleSechL"></div><details class="panel"><summary><b>+ Nouvelle pièce à suivre</b></summary><div class="sform"><label>Nom</label><input id="spNom" maxlength="40" placeholder="ex. bol noyer n°2, plateau chêne">
      <label>Essence</label><select id="spEss">${ESS_BOIS.map((n, i) => `<option value="${i}" ${BL.cx && String(i) === String(BL.v.e) ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>
      <label>Humidité au départ (%) — mesurée aux pointes (au cœur, sur une face fraîche)</label><input id="spU" type="number" min="5" max="200" step="0.1" value="${okU ? mc : ""}" ${okU ? 'data-auto="1"' : ""}>
      <label>Poids au départ (g)</label><input id="spM" type="number" min="1" step="1" value="${okM ? Math.round(m) : ""}" ${okM ? 'data-auto="1"' : ""}></div>
      <p class="muted" style="font-size:13.5px">Bois vert au-dessus de 30 % : les pointes ne savent plus mesurer ; prends 60 % pour une ébauche fraîche, ou pèse un petit morceau avant et après 24 h au four à 103 °C pour le savoir.</p><div class="btns"><button class="btn" id="spAj">Commencer le suivi</button></div><p id="spMsg" class="muted"></p></details>`;
    bleSechListe();
    ["#spU", "#spM"].forEach((k) => { const i = $(k); if (i) i.oninput = () => { delete i.dataset.auto; }; });
    $("#spEss").onchange = () => { $("#spEss").dataset.choisi = "1"; };
    $("#spAj").onclick = () => { const nom = ($("#spNom").value || "").trim().slice(0, 40), u0 = nbr($("#spU").value), m0 = nbr($("#spM").value), M = $("#spMsg");
      if (!nom) { M.textContent = "Donne un nom à la pièce."; return; } if (!(u0 > 0 && u0 < 250)) { M.textContent = "Humidité de départ : entre 5 et 200 %."; return; } if (!(m0 > 0)) { M.textContent = "Poids de départ en grammes."; return; }
      const L2 = store.get("ac_sechage", []); L2.push({ uid: Date.now(), nom, ess: Number($("#spEss").value) || 0, u0, m0, t0: Date.now(), pesees: [] }); store.set("ac_sechage", L2); toast("Suivi commencé : « " + nom + " »", 2500); bleSechage(); };
  }
  function renderBle() {
    const D = window.BLEX ? BLEX.dispo() : "";
    let h = `<h2>📶 Appareil Bluetooth</h2><p class="lead">Les montages de l'appli qui parlent Bluetooth : pH-mètre de poche, humidimètre à bois Atelier et Pro. Mesures en direct, carnet de relevés, suivi du séchage du bois.</p>`;
    if (!D) h += `<div class="panel note"><b>Le Bluetooth n'est pas disponible ici.</b> Il marche dans l'appli Android (version 9.42 ou plus), et sur PC ou téléphone Android dans Chrome, Edge ou Opera (version en ligne). Firefox, Safari et l'iPhone ne savent pas : sur iPhone, l'appli gratuite « Bluefruit Connect » (rubrique UART) affiche les mesures en texte. Le carnet et le suivi du séchage restent utilisables ici, à la main.</div>`;
    else if (!BL.cx) h += `<div class="panel"><p style="margin-top:0">Allume l'appareil (son nom commence par « Oodadou »), à moins de 10 m.${D === "natif" ? " Android demande l'autorisation « Appareils à proximité » la première fois." : ""}</p><div class="btns"><button class="btn" id="bleGo">Se connecter à un appareil</button></div>${BL.err ? `<p class="ko">${esc(BL.err)}</p>` : ""}</div>`;
    else h += `<div class="panel"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><b>📶 ${esc(BL.nom)}</b><button class="btn sec" id="bleStop">Déconnecter</button></div><div id="bleLive" class="ble-live" aria-live="polite"></div><div id="bleCtl"></div></div>`;
    h += `<h3>Carnet de relevés</h3><div id="bleCarnet"></div><p id="bleMsg" class="muted"></p><h3>Suivi du séchage (pesées)</h3><div id="bleSech"></div>`;
    h += `<details class="panel"><summary><b>Sans l'appli : une appli Bluetooth gratuite</b></summary><p style="font-size:14px">nRF Connect (Android, iPhone), Serial Bluetooth Terminal (Android) ou Bluefruit Connect (iPhone, rubrique UART) : connecte-toi à « Oodadou… », service « Nordic UART » ; les mesures arrivent en texte, une ligne par seconde (« ph=7.21 t=24.5 »). Commandes : <code>?</code> (infos), <code>U1</code> (usage n° 1), pour l'humidimètre <code>E3</code> (essence n° 3), <code>G</code> (garder la mesure), <code>T</code> (tarer la balance).</p></details>`;
    $app.innerHTML = `<div class="panel" id="fiche">${h}</div>`;
    if ($("#bleGo")) $("#bleGo").onclick = () => { $("#bleGo").disabled = true; $("#bleGo").innerHTML = `<span class="spin"></span>Recherche…`; bleConnecte(); };
    if ($("#bleStop")) $("#bleStop").onclick = async () => { const c = BL.cx; BL.cx = null; BL.v = {}; BL.t = 0; if (c) await c.ferme(); renderBle(); };
    bleLive(); bleControles(); bleCarnet(); bleSechage();
  }
  function renderDonner() {
    const L = LIENS(), court = (u) => u.replace(/^https:\/\//, "");
    const bloc = (id, titre, sous, url, msg, aide) => `<div class="panel" id="${id}"><h3 style="margin-top:0">${titre}</h3><p class="muted" style="margin:2px 0 10px">${sous}</p>
      <div class="dqr" role="img" aria-label="QR code : ${esc(court(url))}">${qrSVG(url)}</div>
      <p style="word-break:break-all;margin:10px 0 6px;text-align:center;font-size:14px"><a href="${esc(url)}" target="_blank" rel="noopener">${esc(court(url))}</a></p>
      <div class="btns" style="justify-content:center"><button class="btn" data-denv="${esc(url)}" data-dmsg="${esc(msg)}">Envoyer le lien</button><button class="btn sec" data-dcop="${esc(url)}">Copier le lien</button></div>
      <ul style="font-size:14px;margin:10px 0 0;padding-left:18px">${aide.map((x) => `<li>${x}</li>`).join("")}</ul></div>`;
    $app.innerHTML = `<h2>Donner l'appli à quelqu'un</h2>
      <p class="muted" style="margin-top:0">Gratuit, sans publicité. La personne scanne le QR code avec l'appareil photo de son téléphone, ou tu lui envoies le lien (SMS, mail, WhatsApp…).</p>
      <div class="donnerg">${bloc("dApk", "Téléphone Android", "L'appli à installer, toujours la dernière version.", L.apk, "Atelier Créateur pour Android (meubles, objets et montages électroniques à fabriquer soi-même) :", [
        "Ouvrir le fichier téléchargé, puis autoriser « Installer des applis inconnues » si Android le demande.",
        "Si Play Protect affiche un avertissement : « Installer quand même » (l'appli n'est pas encore sur le Play Store).",
        "Ensuite, l'appli propose elle-même les nouvelles versions."])}
      ${bloc("dWeb", "PC, tablette, iPhone", "La version en ligne : rien à installer, toujours à jour.", L.site, "Atelier Créateur, version en ligne pour PC, tablette et iPhone (meubles, objets et montages électroniques à fabriquer soi-même) :", [
        "Sur PC : l'ouvrir dans Chrome ou Edge, puis « Installer » dans la barre d'adresse pour l'avoir comme un programme.",
        "Sur iPhone ou iPad : l'ouvrir dans Safari, puis Partager › « Sur l'écran d'accueil ».",
        "Marche hors ligne après la première ouverture ; un bandeau orange prévient quand une nouvelle version est prête."])}</div>
      <div class="panel"><h3 style="margin-top:0">Ensuite</h3><ul style="padding-left:18px;margin:0">
        <li>Les projets de chacun restent sur son appareil. Avec un compte (Réglages › Synchronisation : une adresse mail et un mot de passe), on les retrouve sur le téléphone et sur le PC.</li>
        <li>Pour se partager des objets ou des projets : chacun crée son compte, puis vous vous ajoutez en amis dans <a href="#" id="dPart">Partage entre utilisateurs</a>.</li>
        <li><a href="confidentialite.html" data-conf>Confidentialité</a> : ce que l'appli garde, où, et comment tout supprimer.</li></ul></div>
      <p id="dMsg" class="muted" aria-live="polite" style="min-height:1.2em"></p>`;
    const M = $("#dMsg");
    $app.querySelectorAll("[data-dcop]").forEach((b) => b.onclick = async () => { M.textContent = (await copierTexte(b.dataset.dcop)) ? "Lien copié : colle-le dans un SMS, un mail ou WhatsApp." : "Copie impossible ici : appuie longuement sur le lien pour le copier."; });
    $app.querySelectorAll("[data-denv]").forEach((b) => b.onclick = async () => {
      const url = b.dataset.denv, txt = b.dataset.dmsg, Cap = window.Capacitor, SH = Cap && Cap.Plugins && Cap.Plugins.Share;
      try {
        if (SH && Cap.isNativePlatform && Cap.isNativePlatform()) { await SH.share({ title: "Atelier Créateur", text: txt, url, dialogTitle: "Envoyer le lien" }); return; }
        if (navigator.share) { await navigator.share({ title: "Atelier Créateur", text: txt, url }); return; }
      } catch (e) { if (/cancel|abort/i.test(String(e && (e.name + " " + e.message)))) return; }
      M.textContent = (await copierTexte(url)) ? "Lien copié (pas d'envoi direct sur cet appareil) : colle-le dans un SMS, un mail ou WhatsApp." : "Appuie longuement sur le lien pour le copier.";
    });
    $("#dPart").onclick = (e) => { e.preventDefault(); goHome(null, "partage"); };
  }
  // ---------- confidentialité : la page confidentialite.html (aussi publiée en ligne), ouverte dans une fenêtre de l'appli ----------
  function ouvrirConfidentialite() {
    if (document.getElementById("confOv")) return;
    const ov = document.createElement("div"); ov.id = "confOv"; ov.setAttribute("data-ov", "1"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Confidentialité");
    ov.style.cssText = "position:fixed;inset:0;z-index:10005;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:8px";
    ov.innerHTML = `<div style="background:#fffdf8;width:100%;max-width:780px;height:100%;max-height:94vh;border-radius:12px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.35)">
      <div style="display:flex;align-items:center;gap:10px;padding:8px 12px;border-bottom:1px solid #e5dccb"><b style="flex:1">Confidentialité</b><a href="${esc(LIENS().site + "confidentialite.html")}" target="_blank" rel="noopener" style="font-size:13px">version en ligne</a><button class="btn sec" id="confX" style="padding:4px 14px">Fermer</button></div>
      <iframe src="confidentialite.html" title="Confidentialité" style="flex:1;border:0;width:100%;background:#fffdf8"></iframe></div>`;
    document.body.appendChild(ov); navPush();
    const fermer = () => { if (!ov.isConnected) return; ov.remove(); navPop(); };
    ov._close = () => ov.remove();   // bouton retour : l'étape d'historique est déjà retirée
    ov.querySelector("#confX").onclick = fermer;
    ov.onclick = (e) => { if (e.target === ov) fermer(); };
  }
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[data-conf]"); if (!a) return; e.preventDefault(); ouvrirConfidentialite(); });
  // lien « ⚙️ Réglages du programme » (réglages du montage) : descend jusqu'au panneau des réglages du programme
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[data-vreg]"); if (!a) return; e.preventDefault(); const x = document.getElementById("progReg"); if (!x) return; const hd = document.querySelector("header"), dh = hd ? hd.getBoundingClientRect().height : 0;
    window.scrollTo({ top: x.getBoundingClientRect().top + window.scrollY - dh - 12, behavior: "smooth" }); x.classList.remove("flash"); void x.offsetWidth; x.classList.add("flash"); });
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[data-vapp]"); if (!a) return; e.preventDefault(); S.view = "appareils"; S.sel = null; S.projet = null; S.persoEdit = null; render(); window.scrollTo(0, 0); });
  // lien « → câblage fil par fil » d'une étape de montage : descend jusqu'au « Câblage pas à pas »
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[data-vcab]"); if (!a) return; e.preventDefault(); const x = document.getElementById("cabPas"); if (!x) return; const hd = document.querySelector("header"), dh = hd ? hd.getBoundingClientRect().height : 0;
    window.scrollTo({ top: x.getBoundingClientRect().top + window.scrollY - dh - 12, behavior: "smooth" }); x.classList.remove("flash"); void x.offsetWidth; x.classList.add("flash"); });
  // lien « → programmer pas à pas » d'une étape de montage : descend jusqu'aux étapes de programmation
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[data-vprog]"); if (!a) return; e.preventDefault(); const x = document.querySelector(".prog-pas") || [...document.querySelectorAll("#app h3")].find((h) => h.textContent.trim() === "Programme"); if (!x) return; const hd = document.querySelector("header"), dh = hd ? hd.getBoundingClientRect().height : 0;
    window.scrollTo({ top: x.getBoundingClientRect().top + window.scrollY - dh - 12, behavior: "smooth" }); x.classList.remove("flash"); void x.offsetWidth; x.classList.add("flash"); });
  // ---------- suppression du compte (Réglages › Synchronisation) : mot de passe demandé, puis tout ce qui est en ligne est effacé ----------
  function supprimerCompteUI(apres) {
    const a = window.SYNC && SYNC.auth(); if (!a || document.getElementById("supprOv")) return;
    const ov = document.createElement("div"); ov.id = "supprOv"; ov.setAttribute("data-ov", "1"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Supprimer mon compte");
    ov.style.cssText = "position:fixed;inset:0;z-index:10003;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:12px";
    ov.innerHTML = `<div style="background:#fffdf8;width:100%;max-width:470px;max-height:94vh;overflow:auto;padding:18px;border-radius:14px;font-size:15px;box-shadow:0 8px 30px rgba(0,0,0,.35)">
      <b style="font-size:18px;color:#b42318">Supprimer mon compte</b>
      <p style="margin:8px 0">Efface <b>définitivement</b> des serveurs : le compte <b>${esc(a.email)}</b>, tes données synchronisées (projets, stock, notes, réglages, photos) et tous les partages que tu as publiés. Impossible de revenir en arrière.</p>
      <p class="muted" style="font-size:13px;margin:6px 0">Tes autres appareils connectés à ce compte seront déconnectés tout seuls (leurs données restent sur eux). Pour garder une copie : Réglages › « Sauvegarder tout dans un fichier » avant de supprimer.</p>
      <label style="display:block;margin:10px 0;font-size:14px"><input type="checkbox" id="spLocal"> Effacer aussi tout ce qui est sur cet appareil (projets, stock, notes, réglages, clés d'IA)</label>
      <input id="spMdp" type="password" autocomplete="current-password" placeholder="ton mot de passe, pour confirmer" style="width:100%;padding:9px;margin:4px 0;box-sizing:border-box">
      <div class="btns" style="margin-top:8px"><button class="btn" id="spGo" style="background:#b42318">Supprimer définitivement</button><button class="btn sec" id="spNon">Annuler</button></div>
      <p id="spMsg" class="muted" style="margin:8px 0 0;min-height:1.2em" aria-live="polite"></p>
      <p style="margin:6px 0 0;font-size:13px"><a href="#" id="spOubli">Mot de passe oublié ?</a> · <a href="confidentialite.html" data-conf>Confidentialité</a></p></div>`;
    document.body.appendChild(ov); navPush();
    const q = (s) => ov.querySelector(s), M = q("#spMsg"); let occupe = false;
    const fermer = () => { if (occupe || !ov.isConnected) return; ov.remove(); navPop(); };
    ov._close = () => { if (!occupe) ov.remove(); };
    q("#spNon").onclick = fermer;
    q("#spMdp").onkeydown = (e) => { if (e.key === "Enter") q("#spGo").click(); };
    q("#spOubli").onclick = async (e) => { e.preventDefault(); try { await SYNC.mdpOublie(a.email); M.textContent = "Mail envoyé à " + a.email + " : choisis un nouveau mot de passe, puis reviens ici."; } catch (er) { M.textContent = er.message || String(er); } };
    q("#spGo").onclick = async () => {
      const mdp = q("#spMdp").value; if (!mdp) { M.textContent = "Tape ton mot de passe pour confirmer."; q("#spMdp").focus(); return; }
      if (navigator.onLine === false) { M.textContent = "Pas de connexion Internet : réessaie quand tu seras en ligne."; return; }
      occupe = true; q("#spGo").disabled = q("#spNon").disabled = true;
      try {
        const r = await SYNC.supprimerCompte(mdp, (t) => { M.innerHTML = `<span class="spin"></span>${esc(t)}`; });
        const local = q("#spLocal").checked;
        if (local) { const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^ac_/.test(k)) ks.push(k); } try { window.__syncPause = true; ks.forEach((k) => localStorage.removeItem(k)); } finally { window.__syncPause = false; } }
        store.set("ac_sync_invite", -1);   // ne pas reproposer tout de suite de créer un compte
        M.textContent = "Compte supprimé" + (r.partages ? ` (avec ${r.partages} partage${r.partages > 1 ? "s" : ""})` : "") + (local ? ". Cet appareil est remis à zéro." : ". Les données de cet appareil sont toujours là.");
        occupe = false;
        setTimeout(() => { if (local) { location.reload(); return; } fermer(); if (apres) apres(); toast("Compte supprimé"); }, 1800);
      } catch (er) { occupe = false; q("#spGo").disabled = q("#spNon").disabled = false; M.textContent = er.message || String(er); }
    };
    setTimeout(() => q("#spMdp").focus(), 50);
  }
  function renderPartage() { if (window.PARTAGE) PARTAGE.render($app, { esc, toast, store, majMenu: menuRender, projets: () => store.get("ac_projets", []), nomProjet, nomCourt: nomCourtProjet, pourPartage: projetPourPartage, fichierPropre: projetFichierPropre, masque: masqueTexte, ajouteRecu: ajouteProjetRecu, voirProjet: (uid) => { const q = store.get("ac_projets", []).find((x) => x.uid === uid); if (!q) return; S.view = "projets"; S.projet = q; render(); window.scrollTo(0, 0); }, goReglages: () => { S.view = "reglages"; render(); setTimeout(() => { const x = $("#syncP"); if (x) x.scrollIntoView(); }, 50); } }); else $app.innerHTML = "<p>Module de partage absent.</p>"; }
  function renderReglages() {
    let h = `<h2>Réglages</h2><div class="panel"><h3 style="margin-top:0">Affichage</h3><label style="display:block;margin:4px 0"><input type="checkbox" id="affN" ${AFF().nuit ? "checked" : ""}> Mode nuit (fond sombre)</label><label style="display:block;margin:4px 0"><input type="checkbox" id="affG" ${AFF().grand ? "checked" : ""}> Texte plus grand (atelier, petits écrans)</label><label style="display:block;margin:4px 0"><input type="checkbox" id="affB" ${AFF().gros ? "checked" : ""}> Gros boutons (atelier, avec des gants)</label></div><div class="panel"><h3 style="margin-top:0">Transport</h3><label>Longueur maxi qui rentre dans ma voiture (mm, 0 = pas de limite)</label><input id="voit" type="number" inputmode="numeric" value="${esc(store.get("ac_voiture", 0))}" style="width:100%;padding:8px"><p class="muted">Ex. : citadine ≈ 1 500, break sièges rabattus ≈ 1 900, utilitaire ≈ 2 500. Les fiches te diront où faire couper les planches en magasin sans couper une pièce en deux.</p></div>${MA ? atelierHTML() : ""}<div class="panel" id="iaPanel"><h3 style="margin-top:0">IA</h3><label style="display:block;margin:4px 0"><input type="checkbox" id="iaOn" ${iaOn() ? "checked" : ""}> IA allumée (même interrupteur que le bouton « IA » en haut)</label><p class="muted">Éteinte : l'appli est une base de données complète et hors ligne (catalogue, montages, plans, stock), aucune proposition d'IA nulle part. Allumée : partout apparaît « Personnaliser » pour adapter un meuble, un objet ou un montage à tes envies, avec ton compte d'assistant IA (Claude, ChatGPT, Gemini, Le Chat…) ou ta clé API.</p><select class="f" id="mode" style="width:100%;padding:8px"><option value="">— Comment utiliser l'IA ? —</option>${MODES.filter((m) => m[0] !== "aucun").map((m) => `<option value="${m[0]}" ${store.get("ac_mode", "") === m[0] ? "selected" : ""}>${esc(m[1])}</option>`).join("")}</select><p class="muted" id="mdesc">${esc((MODES.find((m) => m[0] === store.get("ac_mode", "")) || ["", "", "Pas encore choisi."])[2])}</p><p class="muted" style="font-size:13px"><b>Compte Claude (abonnement gratuit ou payant)</b> : un abonnement ne peut pas être branché directement dans une autre application ; l'appli prépare donc la demande (texte + photo), l'ouvre dans l'appli ou le site Claude, et tu recolles la réponse. <b>Clé API</b> : tout se fait dans l'appli, mais c'est un compte séparé (console.anthropic.com), payé à l'usage.</p></div><div class="panel" id="iaCle"><h3 style="margin-top:0">Mode copier-coller : mon assistant</h3>
      <select class="f" id="assist" style="width:100%;padding:8px">${AIDES_IA.map((a) => `<option value="${a[0]}" ${assist()[0] === a[0] ? "selected" : ""}>${esc(a[1])}</option>`).join("")}</select>
      <p class="muted" style="font-size:13px">Sur téléphone, le menu de partage permet de choisir n'importe quelle appli d'IA ; sur PC, l'appli ouvre le site choisi ici. La demande est toujours copiée : colle-la dans n'importe quel assistant.</p>
      <details class="note" id="iaGratuit" style="margin:8px 0"><summary><b>Avec un compte gratuit : combien de demandes ?</b></summary><ul style="margin:6px 0;padding-left:18px;font-size:14px">
        <li><b>Ça ne coûte rien.</b> L'appli prépare seulement la demande (texte + photo) : elle ne se connecte pas à ton compte et ne voit pas ta consommation.</li>
        <li><b>Claude gratuit :</b> une limite par « session » qui se remet à zéro toutes les 5 heures, et qui varie selon l'affluence. Claude te prévient quand tu l'atteins (ou si une demande est trop longue). Il n'y a pas de compteur pour un compte gratuit : la page Paramètres › Utilisation de claude.ai n'affiche ses jauges qu'avec un abonnement payant.</li>
        <li><b>Ce qui consomme le plus :</b> les photos, les longues réponses (une fiche complète) et les longues conversations, car tout l'historique est relu à chaque message.</li>
        <li><b>Astuces :</b> une nouvelle conversation par projet ; une seule photo nette ; si la limite est atteinte, attends la remise à zéro ou colle la même demande dans un autre assistant gratuit (ChatGPT, Gemini, Le Chat, Copilot ont aussi leurs propres limites).</li></ul>
        ${(() => { const x = (store.get("ac_ia_conso", {}) || {})._collage; if (!x) return `<p class="muted" style="font-size:13px;margin:4px 0">Aucune demande préparée depuis cet appareil pour l'instant.</p>`; const h5 = (x.t || []).filter((t) => Date.now() - t < 5 * 3600e3).length; return `<p style="font-size:14px;margin:4px 0">Demandes préparées depuis cet appareil : <b>${x.n}</b> (dont ${x.photos} avec photo) · dans les 5 dernières heures : <b>${h5}</b> · ≈ ${Math.round(x.car / 6).toLocaleString("fr-FR")} mots envoyés<br><span class="muted" style="font-size:13px">Depuis le ${new Date(x.depuis).toLocaleDateString("fr-FR")} · ${Object.keys(x.par || {}).map((k) => esc((AIDES_IA.find((a) => a[0] === k) || [k, k])[1]) + " : " + x.par[k]).join(", ")} · <a href="#" id="collRaz">remettre à zéro</a></span></p>`; })()}</details>
      <h3>Mode clé API : fournisseur</h3>
      <select class="f" id="fourn" style="width:100%;padding:8px">${Object.keys(FOURN).map((k) => `<option value="${k}" ${fournIA() === k ? "selected" : ""}>${esc(FOURN[k].nom)}</option>`).join("")}</select>
      <p class="muted">Crée une clé sur <a href="${FOURN[fournIA()].obtenir}" target="_blank" rel="noopener">${esc(FOURN[fournIA()].obtenir.replace(/^https:\/\//, ""))}</a> (compte développeur payé à l'usage, indépendant d'un abonnement). Elle reste uniquement sur cet appareil : jamais synchronisée, sauvegardée ni partagée.</p>
      <input type="password" id="k" placeholder="${esc(FOURN[fournIA()].ph)}" value="${esc(rawKey())}" autocomplete="off">
      <h4>Modèle</h4><select class="f" id="m">${(() => { const L = FOURN[fournIA()].mods.slice(); if (!L.some((x) => x[0] === model())) L.unshift([model(), model()]); return L.map((m) => `<option value="${esc(m[0])}" ${model() === m[0] ? "selected" : ""}>${esc(m[1])}</option>`).join(""); })()}</select>
      <div class="btns"><button class="btn" id="ok">Enregistrer</button><button class="btn sec" id="test">Tester la clé</button><button class="btn sec" id="lmod">Lister les modèles de mon compte</button></div><div id="msg" class="muted"></div>
      <h4>Consommation (depuis cet appareil)</h4>${(() => { const c = store.get("ac_ia_conso", {}); const ks = Object.keys(c).filter((k) => k[0] !== "_"); if (!ks.length) return `<p class="muted">Aucune demande envoyée avec une clé API pour l'instant.</p>`; return `<table style="width:100%;font-size:14px"><tr><th style="text-align:left">IA</th><th>Demandes</th><th>Jetons envoyés</th><th>Jetons reçus</th></tr>${ks.map((k) => `<tr><td>${esc((FOURN[k] || { nom: k }).nom)}</td><td style="text-align:center">${c[k].n}</td><td style="text-align:center">${(c[k].e || 0).toLocaleString("fr-FR")}</td><td style="text-align:center">${(c[k].s || 0).toLocaleString("fr-FR")}</td></tr>`).join("")}</table><p class="muted" style="font-size:13px">Depuis le ${new Date(Math.min(...ks.map((k) => c[k].depuis || Date.now()))).toLocaleDateString("fr-FR")} · <a href="#" id="consoRaz">remettre à zéro</a></p>`; })()}
      <p class="muted" style="font-size:13px">1 jeton ≈ ¾ de mot ; une photo ≈ 1 000 à 1 600 jetons ; une fiche complète ≈ 5 000 à 15 000 jetons au total, soit quelques centimes. Le montant exact facturé se voit sur le tableau de bord de ton compte : <a href="${FOURN[fournIA()].conso}" target="_blank" rel="noopener">consommation ${esc(FOURN[fournIA()].nom)}</a>. Conseil : fixe une limite de dépense mensuelle sur ce tableau de bord.</p></div>
      ${(() => { const M = window.MAJ ? MAJ.etat() : null; if (!M) return ""; const dt = M.t ? new Date(M.t) : null; return `<div class="panel" id="majP"><h3 style="margin-top:0">Mises à jour</h3><p style="margin:4px 0">Version installée : <b>${esc(APP_VERSION)}</b>${M.dispo ? ` · dernière version publiée : <b>${esc(M.dispo)}</b>` : ""}${dt ? ` <span class="muted">(vérifié le ${dt.toLocaleDateString("fr-FR")} à ${dt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })})</span>` : ""}</p>${M.web ? "" : `<label style="display:block;margin:4px 0"><input type="checkbox" id="majAuto" ${M.auto ? "checked" : ""}> Chercher une nouvelle version au démarrage (quand il y a Internet)</label>`}<div class="btns"><button class="btn sec" id="majNow">Rechercher maintenant</button></div><div id="majMsg" class="muted"></div><p class="muted" style="font-size:13px">${M.web ? "Version en ligne : elle garde tout sur l'appareil (marche hors ligne) et installe la nouvelle version dès qu'elle est publiée — un bandeau orange « Recharger maintenant » apparaît alors en haut de l'écran." : "L'appli lit seulement la page publique de la dernière version sur GitHub ; la mise à jour est proposée, jamais installée toute seule (Android demande toujours de confirmer)."}</p><p class="muted" style="font-size:13px">Version en ligne, toujours à jour (PC, tablette, iPhone) : <a href="${esc(M.site)}" target="_blank" rel="noopener">${esc(M.site.replace(/^https:\/\//, ""))}</a> — sur PC, Chrome ou Edge proposent « Installer » dans la barre d'adresse ; sur iPhone, Safari › Partager › « Sur l'écran d'accueil ».</p></div>`; })()}
      ${wifiPanneau()}
      ${donneesHTML()}
      <p class="muted">Atelier Créateur v${APP_VERSION} — les plans du catalogue sont calculés sur le téléphone, sans connexion.</p>`;
    $app.innerHTML = h;
    if (MA) bindAtelier();
    $("#affB").onchange = (e) => { store.set("ac_aff", Object.assign(AFF(), { gros: e.target.checked })); appliqueAff(); };
    $("#voit").onchange = (e) => store.set("ac_voiture", Math.max(0, Number(e.target.value) || 0));
    $("#affN").onchange = (e) => { store.set("ac_aff", Object.assign(AFF(), { nuit: e.target.checked })); appliqueAff(); }; $("#affG").onchange = (e) => { store.set("ac_aff", Object.assign(AFF(), { grand: e.target.checked })); appliqueAff(); };
    $("#mode").onchange = (e) => { store.set("ac_mode", e.target.value); $("#mdesc").textContent = (MODES.find((m) => m[0] === e.target.value) || ["", "", "Pas encore choisi."])[2]; };
    $("#iaOn").onchange = (e) => { store.set("ac_ia", e.target.checked); majIA(); };
    const garde = () => { store.set(FOURN[fournIA()].cle, $("#k").value.trim()); setModel($("#m").value); };
    $("#assist").onchange = (e) => store.set("ac_assist", e.target.value);
    $("#fourn").onchange = (e) => { garde(); store.set("ac_fourn", e.target.value); const y = window.scrollY; renderReglages(); window.scrollTo(0, y); };
    $("#ok").onclick = () => { garde(); $("#msg").textContent = "Enregistré."; toast("✔ Clé enregistrée"); };
    $("#test").onclick = async () => {
      garde(); $("#msg").innerHTML = `<span class="spin"></span>Test…`;
      try { const r = await claude('Réponds uniquement avec ce JSON : {"ok":true}', null, 200); $("#msg").textContent = r && r.ok ? "Clé valide ✔ (" + FOURN[fournIA()].nom + ", " + model() + ")" : "Réponse inattendue."; } catch (e) { $("#msg").textContent = "Échec : " + e.message; }
    };
    $("#lmod").onclick = async () => { garde(); $("#msg").innerHTML = `<span class="spin"></span>Lecture des modèles…`; try { const L = await listeModeles(); if (!L.length) { $("#msg").textContent = "Aucun modèle trouvé."; return; } const cur = model(); $("#m").innerHTML = L.map((m) => `<option value="${esc(m[0])}" ${m[0] === cur ? "selected" : ""}>${esc(m[1])}</option>`).join(""); $("#msg").textContent = L.length + " modèle(s) : choisis-en un qui lit les photos, puis « Enregistrer »."; } catch (e) { $("#msg").textContent = "Échec : " + e.message; } };
    if ($("#majAuto")) $("#majAuto").onchange = (e) => MAJ.setAuto(e.target.checked);
    if ($("#majNow")) $("#majNow").onclick = async () => { $("#majMsg").innerHTML = `<span class="spin"></span>Recherche…`; const r = await MAJ.verifier(true); $("#majMsg").textContent = r || ""; };
    if ($("#consoRaz")) $("#consoRaz").onclick = (e) => { e.preventDefault(); const c = store.get("ac_ia_conso", {}); store.set("ac_ia_conso", c._collage ? { _collage: c._collage } : {}); const y = window.scrollY; renderReglages(); window.scrollTo(0, y); };
    if ($("#collRaz")) $("#collRaz").onclick = (e) => { e.preventDefault(); const c = store.get("ac_ia_conso", {}); delete c._collage; store.set("ac_ia_conso", c); const y = window.scrollY; renderReglages(); window.scrollTo(0, y); setTimeout(() => { const d = $("#iaGratuit"); if (d) d.open = true; }, 0); };
    bindDonnees();
  }
  // ---------- sauvegarder / transférer (Réglages et page dédiée du menu) ----------
  // synchronisation par compte (adresse mail) : voir sync.js
  // ---------- Mes Wi-Fi (9.41, wifi.js) : nom et mot de passe des box, enregistrés une seule fois pour tous les montages ----------
  const ouWifi = (w) => (w.local ? "sur cet appareil seulement" : window.SYNC && SYNC.auth && SYNC.auth() ? "dans ton compte" : "sur cet appareil, et dans ton compte dès que tu te connectes");
  function wifiPanneau() {
    if (!window.WIFI) return "";
    const L = WIFI.liste();
    return `<div class="panel" id="wifiP"><h3 style="margin-top:0">📶 Mes Wi-Fi</h3><p class="muted" style="margin:0 0 6px">Pour les montages connectés : le nom et le mot de passe de ta box, enregistrés une seule fois, écrits tout seuls dans le programme quand tu le copies. Jamais dans un partage, une sauvegarde ni un QR code.</p>${L.length ? `<ul class="wf-l">${L.map((w) => `<li><b>${esc(w.lieu)}</b> : ${esc(w.ssid)} <span class="muted">(${ouWifi(w)}${w.defaut ? ", par défaut" : ""})</span></li>`).join("")}</ul>` : `<p style="margin:4px 0">Aucun Wi-Fi enregistré.</p>`}<div class="btns"><button class="btn sec" data-mwifi="${L.length ? "1" : "ajout"}">${L.length ? "Gérer mes Wi-Fi" : "+ Enregistrer le Wi-Fi de ta box"}</button></div></div>`;
  }
  // fenêtre « Mes Wi-Fi » : la liste, ou directement l'ajout (mode « ajout »)
  function wifiFenetre(mode, apres) {
    if (!window.WIFI || document.getElementById("wifiOv")) return;
    const ov = document.createElement("div"); ov.id = "wifiOv";
    ov.style.cssText = "position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:12px";
    let edit = mode === "ajout" ? {} : null;   // Wi-Fi en cours de saisie (null : la liste)
    const compte = !!(window.SYNC && SYNC.auth && SYNC.auth());
    const dessine = () => {
      const L = WIFI.liste(); let h = `<div class="wf" role="dialog" aria-label="Mes Wi-Fi"><b style="font-size:18px">📶 Mes Wi-Fi</b>`;
      if (!edit) {
        h += `<p class="muted" style="margin:4px 0 8px">Le nom et le mot de passe de chaque box, enregistrés une seule fois. Dans les réglages d'un montage connecté, choisis le Wi-Fi : il est écrit tout seul dans le programme quand tu le copies ou le télécharges.</p>`;
        h += L.length ? `<ul class="wf-l">${L.map((w) => `<li><b>${esc(w.lieu)}</b>${w.defaut ? ` <span class="tag">par défaut</span>` : ""}<br><span class="muted">${esc(w.ssid)} · ${ouWifi(w)}</span><span class="wf-b"><a href="#" data-wfe="${esc(w.id)}">Modifier</a> · <a href="#" data-wfs="${esc(w.id)}">Supprimer</a></span></li>`).join("")}</ul>` : `<p>Aucun Wi-Fi enregistré.</p>`;
        h += `<div class="btns"><button class="btn" id="wfAjout">+ Ajouter un Wi-Fi</button><button class="btn sec" id="wfFin">Fermer</button></div>`;
      } else {
        const w = edit;
        h += `<p class="muted" style="margin:4px 0 8px">${w.id ? "Modifier ce Wi-Fi." : "Le nom et le mot de passe de ta box, tels qu'ils sont écrits sous la box (ou sur sa carte Wi-Fi). Majuscules et minuscules comptent."}</p>
          <label class="wf-c">Lieu<input id="wfLieu" maxlength="40" placeholder="Maison, atelier, garage…" value="${esc(w.lieu || "")}"></label>
          <label class="wf-c">Nom du Wi-Fi (de la box)<input id="wfSsid" maxlength="32" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(w.ssid || "")}"></label>
          <label class="wf-c">Mot de passe du Wi-Fi<span class="wf-m"><input id="wfMdp" type="password" maxlength="63" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(w.mdp || "")}"><button type="button" class="btn sec" id="wfVoir" title="Afficher ou cacher le mot de passe" aria-label="Afficher ou cacher le mot de passe">👁</button></span></label>
          <label class="wf-k"><input type="checkbox" id="wfDef" ${w.defaut || !L.length ? "checked" : ""}> Wi-Fi par défaut (choisi pour les nouveaux montages)</label>
          <label class="wf-k"><input type="checkbox" id="wfLoc" ${w.local ? "checked" : ""}> Seulement sur cet appareil (pas dans mon compte)</label>
          <p class="muted" style="font-size:13px;margin:6px 0">${compte ? "Dans ton compte : tu le retrouves sur tes autres appareils connectés à ce compte, et lui seul peut le lire." : "Tu n'es pas connecté à un compte : il reste sur cet appareil (Réglages › Synchronisation pour le retrouver ailleurs)."} Jamais dans un partage, une sauvegarde ni un QR code ; à l'écran, le programme le masque.</p>
          <p id="wfMsg" class="ko" style="margin:4px 0;min-height:1em"></p>
          <div class="btns"><button class="btn" id="wfOk">Enregistrer</button><button class="btn sec" id="wfAnn">${mode === "ajout" && !w.id ? "Annuler" : "Retour"}</button></div>`;
      }
      ov.innerHTML = h + `</div>`;
      const q = (x) => ov.querySelector(x);
      if (!edit) {
        q("#wfAjout").onclick = () => { edit = {}; dessine(); };
        q("#wfFin").onclick = () => ovClose(ov);
        ov.querySelectorAll("[data-wfe]").forEach((a) => a.onclick = (ev) => { ev.preventDefault(); edit = Object.assign({}, WIFI.liste().find((x) => x.id === a.dataset.wfe) || {}); dessine(); });
        ov.querySelectorAll("[data-wfs]").forEach((a) => a.onclick = (ev) => { ev.preventDefault(); if (!a.dataset.sur) { a.dataset.sur = "1"; a.textContent = "Confirmer la suppression"; a.classList.add("ko"); return; } WIFI.supprime(a.dataset.wfs); toast("Wi-Fi supprimé", 2500); dessine(); });
        return;
      }
      q("#wfVoir").onclick = () => { const i = q("#wfMdp"); i.type = i.type === "password" ? "text" : "password"; };
      q("#wfAnn").onclick = () => { if (mode === "ajout" && !edit.id) { ovClose(ov); return; } edit = null; dessine(); };
      q("#wfOk").onclick = () => {
        const ssid = q("#wfSsid").value.trim(), mdp = q("#wfMdp").value, M = q("#wfMsg");
        if (!ssid) { M.textContent = "Le nom du Wi-Fi est obligatoire (écrit sous la box)."; q("#wfSsid").focus(); return; }
        if (mdp && (mdp.length < 8 || mdp.length > 63)) { M.textContent = "Le mot de passe d'une box fait de 8 à 63 caractères : vérifie-le."; q("#wfMdp").focus(); return; }
        if (!mdp && !edit.mdp && !M.dataset.vide) { M.dataset.vide = "1"; M.textContent = "Pas de mot de passe ? Seulement pour un Wi-Fi ouvert (sans mot de passe) : clique encore sur Enregistrer pour confirmer."; return; }
        WIFI.enregistre({ id: edit.id, lieu: q("#wfLieu").value, ssid, mdp, defaut: q("#wfDef").checked, local: q("#wfLoc").checked });
        toast("✔ Wi-Fi enregistré", 2500);
        if (mode === "ajout") { ovClose(ov); return; }
        edit = null; dessine();
      };
      setTimeout(() => { const i = q(edit.id ? "#wfMdp" : "#wfLieu"); if (i) i.focus(); }, 50);
    };
    document.body.appendChild(ov); ovOpen(ov, () => { ov.remove(); if (apres) apres(); }); dessine();
    ov.addEventListener("click", (ev) => { if (ev.target === ov) ovClose(ov); });
  }
  document.addEventListener("click", (ev) => { const a = ev.target && ev.target.closest && ev.target.closest("[data-mwifi]"); if (!a) return; ev.preventDefault();
    const y = window.scrollY; wifiFenetre(a.dataset.mwifi === "ajout" ? "ajout" : "liste", () => { render(); window.scrollTo(0, y); }); });
  function syncHTML() {
    if (!window.SYNC) return "";
    const a = SYNC.auth(), e = SYNC.etat(), c = SYNC.cfg();
    const quand = (t) => new Date(t).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
    let h = `<div class="panel" id="syncP" style="background:#eef6ff"><h3 style="margin-top:0">Synchronisation téléphone ↔ PC (compte par adresse mail)</h3>`;
    if (!SYNC.configure() || window.__syEdit) h += `<p class="muted">Avec un compte (n'importe quelle adresse mail + un mot de passe), tes projets, ton stock, tes notes et réglages se retrouvent automatiquement sur le téléphone et sur le PC. L'appli reste utilisable hors ligne ; la synchro se fait dès qu'il y a Internet. À configurer une seule fois avec le projet Firebase gratuit (voir le guide « Mode d'emploi › Synchronisation »).</p>
      <label>Identifiant du projet Firebase</label><input id="syPid" placeholder="ex. atelier-createur-1234" value="${esc(c.projectId || "")}" style="width:100%;padding:8px"><label>Clé web (« Web API Key »)</label><input id="syKey" placeholder="AIza…" value="${esc(c.apiKey || "")}" style="width:100%;padding:8px"><div class="btns"><button class="btn sec" id="syCfg">Enregistrer la configuration</button></div>`;
    else if (!a) h += `<p class="muted">Connecte-toi avec la même adresse sur le téléphone et sur le PC. Première fois : « Créer mon compte ».</p><input id="syMail" type="email" autocomplete="username" placeholder="adresse mail" style="width:100%;padding:8px;margin:3px 0"><input id="syMdp" type="password" autocomplete="current-password" placeholder="mot de passe (6 caractères minimum)" style="width:100%;padding:8px;margin:3px 0"><div class="btns"><button class="btn" id="syIn">Se connecter</button><button class="btn sec" id="syNew">Créer mon compte</button><button class="btn sec" id="syOubli">Mot de passe oublié</button></div>`;
    else h += `<p>Connecté : <b>${esc(a.email)}</b>${e ? ` · dernière synchro : ${e.ok ? quand(e.date) + (e.recus || e.envoyes ? ` (${e.recus} reçue(s), ${e.envoyes} envoyée(s))` : " (déjà à jour)") : `<span style="color:#c92a2a">échec (${esc(e.err || "")})</span>`}` : ""}</p><p class="muted" style="font-size:13px">Synchro automatique à l'ouverture, quelques secondes après une modification, au retour dans l’appli, toutes les 5 minutes et quand l'appli passe en arrière-plan. Si une même donnée a changé sur les deux appareils, les deux versions sont fusionnées.</p><div class="btns"><button class="btn" id="syGo">Synchroniser maintenant</button><button class="btn sec" id="syOut">Se déconnecter</button></div><p style="margin:10px 0 0;font-size:13px"><a href="#" id="sySuppr" style="color:#b42318">Supprimer mon compte et mes données en ligne…</a></p>`;
    if (SYNC.configure() && !window.__syEdit) h += `<p class="muted" style="font-size:12px;margin:6px 0 0">Projet Firebase : ${esc(c.projectId)} · <a href="#" id="syReset">changer</a>. Les clés API d'IA et le mot de passe ne sont jamais envoyés. · <a href="confidentialite.html" data-conf>Confidentialité</a></p>`;
    return h + `<p id="syMsg" class="muted" style="margin:6px 0 0"></p></div>`;
  }
  function bindSync() {
    if (!$("#syncP")) return; const M = $("#syMsg"), re = () => { const p = $("#syncP"); p.outerHTML = syncHTML(); bindSync(); };
    const go = async (f, ok) => { M.innerHTML = `<span class="spin"></span>…`; try { await f(); re(); const m2 = $("#syMsg"); if (m2) m2.textContent = ok || ""; } catch (er) { M.textContent = er.message || String(er); } };
    if ($("#syCfg")) $("#syCfg").onclick = () => { const pid = $("#syPid").value.trim(), k = $("#syKey").value.trim(); if (!pid || !k) { M.textContent = "Remplis les deux champs."; return; } SYNC.setCfg({ projectId: pid, apiKey: k }); window.__syEdit = false; re(); };
    if ($("#syReset")) $("#syReset").onclick = (ev) => { ev.preventDefault(); if (!confirm("Changer de projet Firebase ? (tu seras déconnecté)")) return; SYNC.deconnecter(); window.__syEdit = true; re(); };
    const idf = () => [$("#syMail").value.trim(), $("#syMdp").value];
    const apres = async () => { const r = await SYNC.synchroniser(); if (r.recus) { setTimeout(() => location.reload(), 800); } };
    if ($("#syIn")) $("#syIn").onclick = () => go(async () => { await SYNC.connecter(...idf()); await apres(); }, "Connecté et synchronisé.");
    if ($("#syNew")) $("#syNew").onclick = () => go(async () => { await SYNC.creerCompte(...idf()); await apres(); }, "Compte créé : tes données sont en ligne. Connecte-toi avec la même adresse sur l'autre appareil.");
    if ($("#syOubli")) $("#syOubli").onclick = () => { const m = $("#syMail").value.trim(); if (!m) { M.textContent = "Tape d'abord ton adresse mail."; return; } go(() => SYNC.mdpOublie(m), "Mail envoyé : suis le lien pour choisir un nouveau mot de passe."); };
    if ($("#syGo")) $("#syGo").onclick = () => go(apres, "");
    if ($("#syOut")) $("#syOut").onclick = () => { SYNC.deconnecter(); re(); };
    if ($("#sySuppr")) $("#sySuppr").onclick = (ev) => { ev.preventDefault(); supprimerCompteUI(re); };
  }
  function donneesHTML() {
    const n = store.get("ac_projets", []).length;
    return syncHTML() + `<div class="panel" id="donnees"><h3 style="margin-top:0">Sauvegarder / transférer mes données</h3><p class="muted" style="margin:0 0 8px">Projets enregistrés : ${n}. Sans compte de synchronisation, tout reste sur cet appareil : pour retrouver ses projets sur un autre appareil (PC ↔ téléphone), on peut aussi les envoyer à la main.</p>
      <p style="margin:6px 0 2px"><b>1. Par fichier</b> (complet, photos comprises) : sauvegarder ici, envoyer le fichier (Mail, Drive, WhatsApp, câble), puis « Restaurer » sur l'autre appareil.</p>
      <div class="btns"><button class="btn" id="dExp">Sauvegarder tout dans un fichier</button><button class="btn sec" id="dImp">Restaurer un fichier de sauvegarde</button></div>
      <p style="margin:10px 0 2px"><b>2. Par QR codes</b> (sans Internet, sans les photos) : un appareil affiche des QR codes, l'autre les lit avec sa caméra.</p>
      <div class="btns"><button class="btn" id="dTr">Transférer par QR codes (envoyer ou recevoir)</button></div>
      <p class="muted" style="margin:8px 0 0">La restauration <b>ajoute</b> à ce qui existe déjà (le stock est remplacé) et montre un résumé avant d'importer ; la clé API n'est jamais exportée.</p><p id="dmsg" style="margin:6px 0 0"></p><input type="file" id="fimp" accept=".json,application/json" hidden></div>`;
  }
  function bindDonnees() {
    bindSync();
    if (!$("#dExp")) return;
    $("#dExp").onclick = () => exporterJSON($("#dmsg"));
    $("#dImp").onclick = () => $("#fimp").click();
    $("#fimp").onchange = async () => { let o; try { o = JSON.parse(await $("#fimp").files[0].text()); } catch (e) { alert("Fichier illisible : ce n'est pas une sauvegarde d'Atelier Créateur."); return; } $("#fimp").value = ""; restaurer(o); };
    $("#dTr").onclick = () => transfertQR();
  }
  function renderDonnees() { $app.innerHTML = `<h2>Sauvegarder / transférer</h2>` + donneesHTML(); bindDonnees(); }
  // restauration commune (fichier ou QR codes) : résumé, confirmation, fusion
  function restaurer(o) {
    const r = window.DONNEES && DONNEES.resume(o); if (!r) { alert("Ce n'est pas une sauvegarde d'Atelier Créateur."); return; }
    if (!r.lignes.length) { alert("La sauvegarde ne contient rien de nouveau."); return; }
    const d = r.date ? new Date(r.date).toLocaleString("fr-FR") : "?";
    if (!confirm("Sauvegarde du " + d + (r.appareil ? " (" + r.appareil + ")" : "") + " :\n\n• " + r.lignes.join("\n• ") + "\n\nImporter ?")) return;
    const n = DONNEES.importer(o); alert(n ? "Données importées." : "Rien n'a été importé."); location.reload();
  }
  function transfertQR() {
    const ov = document.createElement("div"); ov.setAttribute("data-ov", "1"); ov.style.cssText = "position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center";
    ov.innerHTML = `<div style="background:#fffdf8;width:100%;max-width:560px;padding:16px 16px 28px;border-radius:14px 14px 0 0;font-size:16px"><b>Transférer par QR codes</b><p class="muted" style="margin:6px 0 10px">Un appareil <b>envoie</b> (il affiche des QR codes), l'autre <b>reçoit</b> (il les lit avec sa caméra). Sans Internet. Les photos des projets passent seulement par le fichier.</p><button class="btn" data-t="env" style="width:100%;margin:4px 0">Envoyer mes données d'ici</button><button class="btn" data-t="rec" style="width:100%;margin:4px 0">Recevoir des données ici (caméra)</button><button class="btn sec" data-t="" style="width:100%;margin:4px 0">Annuler</button></div>`;
    const fin = () => { ov.remove(); navPop(); };
    ov._close = () => ov.remove(); document.body.appendChild(ov); navPush();
    ov.querySelectorAll("[data-t]").forEach((b) => b.onclick = async () => { ov._close = () => {}; const t = b.dataset.t;
      if (!t) { fin(); return; } ov.remove();   // l'étape d'historique du choix sert à la fenêtre suivante (retour du téléphone = fermer)
      if (t === "env") await TRANSFERT.envoyer(DONNEES.collecter({ sansPhotos: true }), null, true);
      else TRANSFERT.recevoir((o) => restaurer(o), true); });
    ov.onclick = (e) => { if (e.target === ov) { ov._close = () => {}; fin(); } };
  }
  async function exporterJSON(msg) {
    const data = JSON.stringify(DONNEES.collecter()), name = "atelier_sauvegarde_" + new Date().toISOString().slice(0, 10) + ".json";
    const Cap = window.Capacitor, FS = Cap && Cap.Plugins && Cap.Plugins.Filesystem, SH = Cap && Cap.Plugins && Cap.Plugins.Share;
    try {
      if (FS && SH && Cap.isNativePlatform && Cap.isNativePlatform()) { await SAVEFILE.natif(name, data, "utf8", msg); return; }
      await SAVEFILE.web(name, new Blob([data], { type: "application/json" }), msg);
    } catch (e) { if (msg) msg.textContent = "Sauvegarde impossible : " + (e.message || e); }
  }

  // invitation à se connecter au lancement (si pas encore de compte sur cet appareil)
  function inviteSync() {
    if (!window.SYNC || !SYNC.configure() || SYNC.auth() || document.querySelector("[data-ov]")) return;
    if (navigator.webdriver && !window.__testInvite) return;   // tests automatiques : pas de fenêtre au démarrage (sauf test dédié)
    const inv = store.get("ac_sync_invite", 0); if (inv === -1 || (inv && Date.now() < inv)) return;
    const natif = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()), ici = natif ? "ce téléphone" : "ce PC", autre = natif ? "ton PC" : "ton téléphone";
    const ov = document.createElement("div"); ov.setAttribute("data-ov", "1"); ov.id = "invSync"; ov.style.cssText = "position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:12px";
    ov.innerHTML = `<div style="background:#fffdf8;width:100%;max-width:440px;padding:18px;border-radius:14px;font-size:16px;box-shadow:0 8px 30px rgba(0,0,0,.25)">
      <b style="font-size:18px">Retrouver tes projets partout</b>
      <p class="muted" style="margin:6px 0 10px">Connecte-toi pour avoir les mêmes projets, stock et notes sur ${ici} et sur ${autre}. Sans compte, tout reste sur ${ici} (l'appli marche aussi hors ligne).</p>
      <input id="ivMail" type="email" autocomplete="username" placeholder="adresse mail" style="width:100%;padding:9px;margin:3px 0;box-sizing:border-box">
      <input id="ivMdp" type="password" autocomplete="current-password" placeholder="mot de passe (6 caractères min.)" style="width:100%;padding:9px;margin:3px 0;box-sizing:border-box">
      <div class="btns" style="margin-top:8px"><button class="btn" id="ivIn">Se connecter</button><button class="btn sec" id="ivNew">Créer mon compte</button></div>
      <p id="ivMsg" class="muted" style="margin:8px 0 0;min-height:1em"></p>
      <p style="margin:10px 0 0;font-size:14px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><a href="#" id="ivOubli">Mot de passe oublié ?</a><span><a href="#" id="ivTard">Plus tard</a> · <a href="#" id="ivJamais">Ne plus demander</a></span></p>
      <p class="muted" style="margin:6px 0 0;font-size:12px">Possible à tout moment dans Réglages › Synchronisation. Les clés API d'IA ne sont jamais envoyées.</p></div>`;
    document.body.appendChild(ov);
    const M = ov.querySelector("#ivMsg"), q = (s) => ov.querySelector(s), idf = () => [q("#ivMail").value.trim(), q("#ivMdp").value];
    const ferme = () => ov.remove();
    const go = async (f, ok) => { M.innerHTML = `<span class="spin"></span>…`; try { await f(); M.textContent = ok; const r = await SYNC.synchroniser(); setTimeout(() => { ferme(); if (r && r.recus) location.reload(); else render(); }, 900); } catch (er) { M.textContent = er.message || String(er); } };
    q("#ivIn").onclick = () => go(() => SYNC.connecter(...idf()), "Connecté : synchronisation…");
    q("#ivNew").onclick = () => go(() => SYNC.creerCompte(...idf()), "Compte créé : synchronisation…");
    q("#ivOubli").onclick = async (e) => { e.preventDefault(); const m = q("#ivMail").value.trim(); if (!m) { M.textContent = "Tape d'abord ton adresse mail."; return; } try { await SYNC.mdpOublie(m); M.textContent = "Mail envoyé : suis le lien pour choisir un nouveau mot de passe."; } catch (er) { M.textContent = er.message || String(er); } };
    q("#ivTard").onclick = (e) => { e.preventDefault(); store.set("ac_sync_invite", Date.now() + 7 * 864e5); ferme(); };
    q("#ivJamais").onclick = (e) => { e.preventDefault(); store.set("ac_sync_invite", -1); ferme(); };
  }

  render();
  setTimeout(inviteSync, 600);
  setTimeout(() => { if (window.MAJ) MAJ.verifier(false); }, 3000);   // nouvelle version publiée ? (proposée, jamais imposée)
  // nouveaux partages depuis la dernière visite : pastille dans le menu, et un message si un ami a partagé quelque chose « pour toi »
  setTimeout(async () => { if (!window.PARTAGE || !PARTAGE.nouveautes) return; const r = await PARTAGE.nouveautes({ store }); if (!r || !r.n) return; menuRender(); if (r.pt && S.view !== "partage") toast(r.pt > 1 ? `🔒 ${r.pt} nouveaux partages pour toi (menu › Partage)` : `🔒 ${r.de && r.de !== "anonyme" ? r.de : "Un ami"} t'a partagé « ${r.titre} » (menu › Partage)`, 5000); }, 6000);
})();
