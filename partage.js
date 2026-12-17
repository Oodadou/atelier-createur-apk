/* Partage entre utilisateurs : chacun peut publier un projet avec ses fichiers (PDF, STL, DXF, KiCad, photos…).
   Stockage dans Firestore (projet Firebase de l'appli, formule gratuite) : fiche « partages/{id} » + fichiers découpés
   en morceaux « partages/{id}/parts/{fichier}_{n} ». 5 Mo maxi par fichier et 20 Mo par partage dans l'espace commun ;
   au-delà (ou si l'espace commun est plein à 90 %), le fichier est annoncé « sur demande » et l'auteur est contacté par mail.
   Chaque partage est soit public (tous les comptes connectés), soit réservé à des amis choisis (adresses mail de leur
   compte, champ « pour ») : la liste est lue par 3 requêtes qui correspondent exactement aux règles Firestore
   (publics, adressés à moi, les miens). Règles à coller : voir REGLES_FIRESTORE_a_coller.txt. */
(function (G) {
  "use strict";
  const MO = 1024 * 1024, QUOTA = 1024 * MO, MORCEAU = 700000, PAR_PARTAGE = 20 * MO;   // 1 Go gratuit ; ~700 000 caractères base64 par document
  // taille maxi d'un fichier : 5 Mo, tant que l'espace commun n'est pas plein à 90 % (ensuite : tout passe « sur demande »)
  function plafond(utilise) { return utilise / QUOTA < 0.9 ? 5 * MO : 0; }
  // formats acceptés et logiciels GRATUITS pour les ouvrir (les fichiers exécutables sont refusés)
  const FORMATS = {
    pdf: ["PDF", "navigateur, lecteur PDF du téléphone"], png: ["Image", "partout"], jpg: ["Image", "partout"], jpeg: ["Image", "partout"], webp: ["Image", "partout"], svg: ["Dessin vectoriel", "Inkscape, navigateur"],
    stl: ["Modèle 3D (impression)", "PrusaSlicer, Cura, Bambu Studio ; aperçu : navigateur / Windows « Visionneuse 3D »"], "3mf": ["Projet d'impression 3D", "PrusaSlicer, Cura, Bambu Studio"], obj: ["Modèle 3D", "Blender, PrusaSlicer"], gcode: ["Fichier machine (imprimante/CNC)", "à vérifier pour SA machine avant usage"],
    step: ["CAO 3D (STEP)", "FreeCAD ; export STL possible"], stp: ["CAO 3D (STEP)", "FreeCAD ; export STL possible"], iges: ["CAO 3D (IGES)", "FreeCAD"], igs: ["CAO 3D (IGES)", "FreeCAD"], fcstd: ["Projet FreeCAD", "FreeCAD"], f3d: ["Projet Fusion", "Fusion (licence perso gratuite) ; demander aussi un STEP"], skp: ["SketchUp", "SketchUp Free (web)"], blend: ["Blender", "Blender"],
    dxf: ["Plan 2D (DXF)", "LibreCAD, QCAD, FreeCAD, Inkscape"], dwg: ["Plan AutoCAD (DWG)", "ODA File Converter (gratuit) → DXF, puis LibreCAD/QCAD ; DWG FastView pour regarder"],
    kicad_pcb: ["Circuit KiCad", "KiCad"], kicad_sch: ["Schéma KiCad", "KiCad"], kicad_pro: ["Projet KiCad", "KiCad"], gbr: ["Gerber (fabrication PCB)", "KiCad GerbView, sites des fabricants"], drl: ["Perçage PCB", "KiCad GerbView"], brd: ["Eagle", "KiCad (import Eagle)"], sch: ["Schéma (Eagle/autre)", "KiCad (import Eagle)"], dsn: ["Cadence / OrCAD", "logiciel Cadence (payant) ; demander un PDF + Gerber"], opj: ["Projet OrCAD", "logiciel Cadence (payant) ; demander un PDF + Gerber"],
    ino: ["Programme Arduino", "Arduino IDE"], txt: ["Texte", "partout"], md: ["Texte", "partout"], csv: ["Tableau", "LibreOffice, Excel"], xlsx: ["Tableur", "LibreOffice Calc"], ods: ["Tableur", "LibreOffice Calc"], docx: ["Document", "LibreOffice Writer"], odt: ["Document", "LibreOffice Writer"],
    json: ["Données (ex. projet .atelier.json)", "Atelier Créateur › Mes projets › Importer"], zip: ["Archive", "décompresser (Windows, téléphone)"],
  };
  const ext = (n) => (String(n).toLowerCase().match(/\.([a-z0-9_]+)$/) || ["", ""])[1];
  const CATS = ["Meuble", "Objet / déco", "Électronique / KiCad", "Impression 3D", "Métal / soudure", "Tournage", "Électricité", "Plomberie", "Électrotechnique / automatisme", "Jardin / autonomie", "Distillerie", "Autre"];
  const LIC = [["cc-by", "Libre, en citant l'auteur (CC BY)"], ["cc-by-nc", "Libre, en citant l'auteur, pas d'usage commercial (CC BY-NC)"], ["perso", "Usage personnel seulement"]];
  const mo = (o) => !o ? "0 Mo" : o >= MO ? (o / MO).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " Mo" : Math.max(1, Math.round(o / 1024)) + " ko";

  // ---------- Firestore (REST) ----------
  const enc = (v) => v == null ? { nullValue: null } : typeof v === "boolean" ? { booleanValue: v } : typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : Array.isArray(v) ? { arrayValue: { values: v.map(enc) } } : typeof v === "object" ? { mapValue: { fields: champs(v) } } : { stringValue: String(v) };
  const champs = (o) => { const f = {}; Object.keys(o).forEach((k) => { if (o[k] !== undefined) f[k] = enc(o[k]); }); return f; };
  const dec = (v) => !v ? null : "stringValue" in v ? v.stringValue : "integerValue" in v ? Number(v.integerValue) : "doubleValue" in v ? v.doubleValue : "booleanValue" in v ? v.booleanValue : "arrayValue" in v ? (v.arrayValue.values || []).map(dec) : "mapValue" in v ? lit(v.mapValue.fields || {}) : null;
  const lit = (f) => { const o = {}; Object.keys(f || {}).forEach((k) => { o[k] = dec(f[k]); }); return o; };
  async function req(m, chemin, corps) {
    const S = G.SYNC; if (!S || !S.auth()) throw new Error("Connecte-toi d'abord (Réglages › Synchronisation).");
    const a = await S.jeton(); const r = await fetch(S.docUrl() + chemin, { method: m, headers: { "content-type": "application/json", authorization: "Bearer " + a.idToken }, body: corps ? JSON.stringify(corps) : undefined });
    if (m === "GET" && r.status === 404) return null;
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = j.error || {}; throw new Error(e.status === "PERMISSION_DENIED" ? "Accès refusé par Firebase : les règles du partage ne sont pas encore installées dans la console (voir LISEZ-MOI), ou ce partage n'est pas à toi." : (e.message || "Erreur " + r.status)); }
    return j;
  }
  async function requete(champ, op, valeur) {
    const S = G.SYNC, a = await S.jeton(), url = S.docUrl().replace(/\/$/, "") + ":runQuery";
    const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + a.idToken }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "partages" }], where: { fieldFilter: { field: { fieldPath: champ }, op, value: enc(valeur) } }, limit: 500 } }) });
    const j = await r.json().catch(() => null);
    if (!r.ok) { const e = (Array.isArray(j) ? j[0] : j || {}).error || {}; throw new Error(e.status === "PERMISSION_DENIED" ? "Accès refusé par Firebase : colle les règles de la version 9.31 dans la console (fichier REGLES_FIRESTORE_a_coller.txt)." : (e.message || "Erreur " + r.status)); }
    return (Array.isArray(j) ? j : []).filter((x) => x.document).map((x) => Object.assign(lit(x.document.fields), { id: x.document.name.split("/").pop() }));
  }
  const monMail = () => { const a = G.SYNC.auth(); return a && a.email ? G.SYNC.net(a.email) : ""; };
  async function liste() {
    const a = G.SYNC.auth(), m = monMail(), L = await Promise.all([requete("public", "EQUAL", true), m ? requete("pour", "ARRAY_CONTAINS", m) : [], requete("uid", "EQUAL", a.uid)]), M = new Map();
    L.forEach((t) => t.forEach((p) => M.set(p.id, p)));
    return [...M.values()].sort((x, y) => (y.date || 0) - (x.date || 0));
  }
  const b64 = (buf) => { const u = new Uint8Array(buf); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  async function publier(meta, fichiers, prog) {
    const a = G.SYNC.auth(), d = await req("POST", "partages", { fields: champs(Object.assign({}, meta, { uid: a.uid, date: Date.now(), complet: false })) }), id = d.name.split("/").pop();
    try {
      for (let k = 0; k < fichiers.length; k++) { const f = fichiers[k]; if (!f.data) continue; const s = b64(f.data);
        for (let i = 0; i * MORCEAU < s.length; i++) { if (prog) prog(`Envoi de ${f.nom} : ${Math.round(100 * i * MORCEAU / s.length)} %`); await req("PATCH", `partages/${id}/parts/f${k}_${i}`, { fields: { d: { stringValue: s.slice(i * MORCEAU, (i + 1) * MORCEAU) } } }); } }
      await req("PATCH", `partages/${id}?updateMask.fieldPaths=complet`, { fields: { complet: { booleanValue: true } } });
    } catch (e) { try { await supprimer(Object.assign({}, meta, { id })); } catch (e2) { /* nettoyage au mieux */ } throw e; }
    return id;
  }
  async function telecharger(p, k, prog) {
    const f = p.fichiers[k]; let s = "";
    for (let i = 0; i < f.n; i++) { if (prog) prog(`Téléchargement de ${f.nom} : ${Math.round(100 * i / f.n)} %`); const d = await req("GET", `partages/${p.id}/parts/f${k}_${i}`); if (!d) throw new Error("Fichier incomplet sur le serveur."); s += d.fields.d.stringValue; }
    return s;
  }
  async function supprimer(p) {
    for (let k = 0; k < (p.fichiers || []).length; k++) for (let i = 0; i < (p.fichiers[k].n || 0); i++) { try { await req("DELETE", `partages/${p.id}/parts/f${k}_${i}`); } catch (e) { /* déjà absent */ } }
    await req("DELETE", `partages/${p.id}`);
  }
  // suppression du compte : tous les partages publiés par ce compte (fiche + fichiers)
  async function supprimerMesPartages() { const a = G.SYNC && G.SYNC.auth(); if (!a) return 0; const L = await requete("uid", "EQUAL", a.uid); for (const p of L) await supprimer(p); CACHE = null; return L.length; }
  async function signaler(p, raison) { const a = G.SYNC.auth(); await req("POST", "signalements", { fields: champs({ partage: p.id, titre: p.titre || "", raison: raison || "", uid: a.uid, date: Date.now() }) }); }

  // ---------- écran ----------
  let C = null, CACHE = null, FILTRE = "", Q = "", VUE = "", VU = null;
  // amis (adresse mail de leur compte Atelier + nom), gardés dans les données de l'utilisateur (synchronisées)
  const amis = () => (C.store.get("ac_amis", []) || []).filter((x) => x && x.email);
  const nomAmi = (e) => (amis().find((x) => x.email === e) || {}).nom || e;
  const mailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  function ajouteAmi(email, nom) { const e = G.SYNC.net(email || ""); if (!mailOk(e)) return "Adresse mail invalide."; if (e === monMail()) return "C'est ton adresse."; const L = amis(); if (L.some((x) => x.email === e)) return "Déjà dans tes amis."; L.push({ email: e, nom: String(nom || "").trim().slice(0, 40) || e.split("@")[0] }); C.store.set("ac_amis", L); return ""; }
  const amisHTML = (esc) => `<details class="panel" id="paAmis"><summary><b>Mes amis</b> (${amis().length}) <span class="muted" style="font-size:13px">— pour leur partager un projet à eux seuls</span></summary>
      <p class="muted" style="font-size:13px;margin:6px 0">Ajoute l'adresse mail avec laquelle ton ami se connecte à l'appli (Réglages › Synchronisation). Il n'a rien à accepter : il verra tes partages « Pour toi ».</p>
      ${amis().map((x) => `<div style="display:flex;align-items:center;gap:8px;border-bottom:1px solid #eee;padding:4px 0"><span style="flex:1"><b>${esc(x.nom)}</b> <span class="muted">${esc(x.email)}</span></span><button class="btn sec" style="padding:2px 10px" data-amid="${esc(x.email)}">Retirer</button></div>`).join("")}
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"><input id="amMail" type="email" placeholder="adresse mail de son compte" style="flex:2;min-width:180px;padding:8px"><input id="amNom" placeholder="nom (ex. Paul)" maxlength="40" style="flex:1;min-width:110px;padding:8px"><button class="btn" id="amAdd">Ajouter</button></div><div id="amMsg" class="muted"></div></details>`;
  function bindAmis(el, apres) {
    const b = el.querySelector("#amAdd"); if (b) b.onclick = () => { const r = ajouteAmi(el.querySelector("#amMail").value, el.querySelector("#amNom").value); if (r) { el.querySelector("#amMsg").textContent = r; return; } C.toast("✔ Ami ajouté"); apres(); };
    el.querySelectorAll("[data-amid]").forEach((x) => x.onclick = () => { C.store.set("ac_amis", amis().filter((y) => y.email !== x.dataset.amid)); apres(); });
  }
  function render(el, ctx) {
    C = ctx; const esc = ctx.esc, S = G.SYNC;
    if (!S || !S.configure() || !S.auth()) {
      el.innerHTML = `<h2>Partage entre utilisateurs</h2><div class="panel"><p>Le partage utilise ton compte de synchronisation : connecte-toi (ou crée ton compte) pour voir et publier des projets.</p><div class="btns"><button class="btn" id="paCx">Me connecter</button></div></div>${aideHTML(esc)}`;
      el.querySelector("#paCx").onclick = () => ctx.goReglages(); return;
    }
    if (VU == null) VU = Number(ctx.store.get("ac_partage_vu", 0)) || 0;   // ce qui est plus récent que la dernière visite est « Nouveau »
    el.innerHTML = `<h2>Partage entre utilisateurs</h2><p class="muted">Projets et fichiers publiés par les utilisateurs de l'appli (PDF, STL, DXF, KiCad, photos…), pour tous ou seulement pour des amis. Ils restent ici, à part du catalogue de l'appli : <span class="pa-b nv">Nouveau</span> = arrivé depuis ta dernière visite, <span class="pa-b pt">🔒 Pour toi</span> = partagé avec toi seulement.</p>
      <div class="btns"><button class="btn" id="paNew">+ Partager un projet</button><button class="btn sec" id="paMaj">Actualiser</button></div>
      <div class="chips" id="paVue" style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">${[["", "Tout"], ["nv", "Nouveautés"], ["moi", "Pour moi"], ["miens", "Mes partages"]].map((v) => `<button class="btn ${VUE === v[0] ? "" : "sec"}" style="padding:4px 12px" data-vue="${v[0]}">${v[1]}</button>`).join("")}</div>
      <div class="panel" style="padding:8px"><input id="paQ" placeholder="Rechercher (titre, mot, format…)" value="${esc(Q)}" style="width:100%;padding:8px"><select id="paCat" style="width:100%;padding:8px;margin-top:6px"><option value="">Toutes les catégories</option>${CATS.map((c) => `<option ${FILTRE === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>
      <div id="paEsp" class="muted"></div><div id="paList"><p class="muted"><span class="spin"></span>Chargement…</p></div>${amisHTML(esc)}${aideHTML(esc)}
      <label class="muted" style="display:block;margin-top:14px;font-size:13px"><input type="checkbox" id="paMod" ${ctx.store.get("ac_moderateur", false) ? "checked" : ""}> Mode modérateur (afficher « Supprimer » sur tous les partages — seul le compte modérateur déclaré dans les règles Firebase peut réellement supprimer)</label>`;
    el.querySelector("#paNew").onclick = () => formulaire(el);
    el.querySelector("#paMaj").onclick = () => { CACHE = null; render(el, ctx); };
    el.querySelector("#paQ").oninput = (e) => { Q = e.target.value; affiche(el); };
    el.querySelector("#paCat").onchange = (e) => { FILTRE = e.target.value; affiche(el); };
    el.querySelector("#paMod").onchange = (e) => { ctx.store.set("ac_moderateur", e.target.checked); affiche(el); };
    el.querySelectorAll("[data-vue]").forEach((b) => b.onclick = () => { VUE = b.dataset.vue; el.querySelectorAll("[data-vue]").forEach((x) => x.classList.toggle("sec", x !== b)); affiche(el); });
    bindAmis(el, () => { render(el, ctx); const d = el.querySelector("#paAmis"); if (d) d.open = true; });
    const vu = () => { ctx.store.set("ac_partage_vu", Date.now()); ctx.store.set("ac_partage_nouv", { n: 0, t: Date.now() }); if (ctx.majMenu) ctx.majMenu(); };
    if (CACHE) { affiche(el); vu(); } else liste().then((L) => { CACHE = L; affiche(el); vu(); }).catch((e) => { el.querySelector("#paList").innerHTML = `<p class="muted">${esc(e.message)}</p>`; });
  }
  const utilise = () => (CACHE || []).reduce((t, p) => t + (p.taille || 0), 0);
  function affiche(el) {
    const esc = C.esc, a = G.SYNC.auth(), mod = C.store.get("ac_moderateur", false), u = utilise(), pf = plafond(u);
    el.querySelector("#paEsp").innerHTML = `Espace commun utilisé : ${mo(u)} sur 1 Go · taille maxi par fichier en ce moment : <b>${pf ? mo(pf) + " (20 Mo par partage)" : "envoi direct par mail uniquement (espace presque plein)"}</b>`;
    const q = Q.trim().toLowerCase();
    const nouveau = (p) => p.uid !== a.uid && (p.date || 0) > VU, pourMoi = (p) => p.public === false && p.uid !== a.uid;
    const L = (CACHE || []).filter((p) => p.complet !== false && (!FILTRE || p.cat === FILTRE) && (VUE !== "nv" || nouveau(p)) && (VUE !== "moi" || pourMoi(p)) && (VUE !== "miens" || p.uid === a.uid) && (!q || [p.titre, p.desc, p.cat, p.auteur, (p.fichiers || []).map((f) => f.nom).join(" ")].join(" ").toLowerCase().includes(q)));
    if (!L.length) { el.querySelector("#paList").innerHTML = `<p class="muted">${(CACHE || []).length ? "Aucun partage ne correspond." : "Aucun partage pour l'instant : sois le premier !"}</p>`; return; }
    const qui = (p) => p.uid === a.uid ? (p.public === false ? `<span class="pa-b am">🔒 Amis : ${esc((p.pour || []).map(nomAmi).join(", "))}</span>` : `<span class="pa-b pu">Public</span>`) : pourMoi(p) ? `<span class="pa-b pt">🔒 Pour toi</span>` : "";
    el.querySelector("#paList").innerHTML = L.map((p) => `<div class="panel" data-pid="${esc(p.id)}">${nouveau(p) ? `<span class="pa-b nv">Nouveau</span> ` : ""}${qui(p)} <b>${esc(p.titre)}</b> <span class="muted">· ${esc(p.cat || "")} · par ${esc(p.auteur || "anonyme")} · ${new Date(p.date || 0).toLocaleDateString("fr-FR")}</span>
      ${p.desc ? `<p style="white-space:pre-wrap;margin:6px 0">${esc(p.desc)}</p>` : ""}
      <ul style="margin:6px 0;padding-left:18px">${(p.fichiers || []).map((f, k) => { const fo = FORMATS[ext(f.nom)]; return `<li><b>${esc(f.nom)}</b> (${mo(f.taille || 0)}) ${f.demande ? `<span class="muted">— trop gros pour l'espace commun : disponible sur demande auprès de l'auteur${p.contact ? " (bouton « Demander par mail » ci-dessous)" : ""}</span>` : `<button class="btn sec" style="padding:3px 10px;font-size:14px" data-dl="${k}">Télécharger</button>${/\.atelier\.json$/i.test(f.nom) && C.ajouteRecu ? ` <button class="btn" style="padding:3px 10px;font-size:14px" data-imp="${k}">📥 Ajouter à mes projets</button>` : ""}`}${fo ? `<br><span class="muted" style="font-size:13px">${esc(fo[0])} — s'ouvre avec : ${esc(fo[1])}</span>` : ""}</li>`; }).join("")}</ul>
      <p class="muted" style="font-size:13px;margin:4px 0">Licence : ${esc((LIC.find((l) => l[0] === p.licence) || ["", p.licence || "non précisée"])[1])}</p>
      <div class="btns">${p.contact ? (() => { const dem = (p.fichiers || []).filter((f) => f.demande).map((f) => f.nom); return `<a class="btn sec" href="mailto:${esc(p.contact)}?subject=${encodeURIComponent("Atelier Créateur — ton partage « " + (p.titre || "") + " »")}${dem.length ? "&body=" + encodeURIComponent("Bonjour,\n\nJ'ai vu ton partage « " + (p.titre || "") + " » dans Atelier Créateur. Pourrais-tu m'envoyer " + (dem.length > 1 ? "les fichiers suivants" : "le fichier") + " : " + dem.join(", ") + " ? (par exemple avec un lien WeTransfer, SwissTransfer ou Drive)\n\nMerci !") : ""}">${dem.length ? "Demander par mail" : "Contacter l'auteur par mail"}</a>`; })() : ""}${p.uid === a.uid || mod ? `<button class="btn sec" data-del="1">Supprimer</button>` : `<button class="btn sec" data-sig="1">Signaler</button>`}</div><div class="muted" data-msg="1"></div></div>`).join("");
    el.querySelectorAll("[data-pid]").forEach((box) => { const p = L.find((x) => x.id === box.dataset.pid), M = box.querySelector("[data-msg]");
      box.querySelectorAll("[data-imp]").forEach((b) => b.onclick = async () => { const k = Number(b.dataset.imp);
        try { const s = await telecharger(p, k, (t) => { M.textContent = t; }), bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
          const o = JSON.parse(new TextDecoder().decode(u).replace(/^\ufeff/, "")); if (!o || o.format !== "atelier-createur-projet" || !o.projet) throw new Error("ce n'est pas un projet de l'appli");
          if (!o.projet.partage || !o.projet.partage.de) o.projet.partage = Object.assign({}, o.projet.partage || {}, { de: p.auteur && p.auteur !== "anonyme" ? p.auteur : "" });
          const q = C.ajouteRecu(o.projet); M.innerHTML = `✔ Ajouté à Mes projets : « ${C.esc(C.nomProjet(q))} »${C.voirProjet ? ` — <a href="#" data-voirq="1">l'ouvrir</a>` : ""}`; C.toast("📥 Projet ajouté à Mes projets", 3000);
          const v = M.querySelector("[data-voirq]"); if (v) v.onclick = (ev) => { ev.preventDefault(); C.voirProjet(q.uid); };
        } catch (e) { M.textContent = "Ajout impossible : " + e.message; } });
      box.querySelectorAll("[data-dl]").forEach((b) => b.onclick = async () => { const k = Number(b.dataset.dl), f = p.fichiers[k]; try { const s = await telecharger(p, k, (t) => { M.textContent = t; }); M.textContent = ""; await enregistre(f.nom, s, M); } catch (e) { M.textContent = e.message; } });
      const d = box.querySelector("[data-del]"); if (d) d.onclick = async () => { if (!confirm("Supprimer définitivement « " + p.titre + " » et ses fichiers du partage ?")) return; M.innerHTML = `<span class="spin"></span>Suppression…`; try { await supprimer(p); CACHE = CACHE.filter((x) => x.id !== p.id); C.toast("Partage supprimé"); affiche(el); } catch (e) { M.textContent = e.message; } };
      const sg = box.querySelector("[data-sig]"); if (sg) sg.onclick = async () => { const r = prompt("Pourquoi signaler ce partage ? (contenu illégal, copié, dangereux, hors sujet…)"); if (r == null) return; try { await signaler(p, r); M.textContent = "Merci : le signalement est transmis au modérateur."; } catch (e) { M.textContent = e.message; } }; });
  }
  async function enregistre(nom, s, M) {
    const SF = G.SAVEFILE; if (SF && SF.isNative()) { await SF.natif(nom, s, null, M); return; }
    const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const blob = new Blob([u], { type: "application/octet-stream" }); if (SF) await SF.web(nom, blob, M); else { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom; a.click(); }
  }
  // fichier choisi pour un partage : un texte (.ino, .txt, .json…) est nettoyé (Wi-Fi, noms secrets, clés) ; une sauvegarde complète est refusée
  const TEXTE = ["ino", "txt", "md", "csv", "json"];
  async function prepare(f) {
    const x = ext(f.name), o = { nom: f.name, taille: f.size, refuse: !FORMATS[x], file: f };
    if (o.refuse || !TEXTE.includes(x) || !C.masque) return o;
    if (x === "json") { try { const d = await f.slice(0, 2000).text(); if (/"format"\s*:\s*"atelier-createur-sauvegarde"/.test(d)) { o.refuse = "sauvegarde"; return o; } } catch (er) { return o; } }
    if (f.size > 5 * MO) return o;
    let t; try { t = await f.text(); } catch (er) { return o; }
    let t2 = null;
    if (x === "json") { try { const j = JSON.parse(t.replace(/^\ufeff/, "")); if (j && j.format === "atelier-createur-sauvegarde") { o.refuse = "sauvegarde"; return o; }
      if (j && j.format === "atelier-createur-projet" && j.projet && C.fichierPropre) { const av = JSON.stringify(j.projet); j.projet = C.fichierPropre(j.projet); if (JSON.stringify(j.projet) !== av) t2 = JSON.stringify(j); } } catch (er) { /* JSON quelconque : nettoyé comme un texte */ } }
    if (t2 == null) { const m = C.masque(t); if (m !== t) t2 = m; }
    if (t2 != null) { const b = new TextEncoder().encode(t2); o.data = b.buffer; o.taille = b.length; o.propre = true; }
    return o;
  }
  function formulaire(el) {
    const esc = C.esc, a = G.SYNC.auth(), pf = plafond(utilise()), FICH = [];
    el.innerHTML = `<button class="back" id="paRet">← Partage</button><h2>Partager un projet</h2><div class="panel">
      <label>Titre</label><input id="pfT" style="width:100%;padding:8px" maxlength="120">
      <label>Catégorie</label><select id="pfC" style="width:100%;padding:8px">${CATS.map((c) => `<option>${esc(c)}</option>`).join("")}</select>
      <label>Description (matériaux, cotes, difficultés, ce qui a marché…)</label><textarea id="pfD" rows="5" style="width:100%;padding:8px" maxlength="4000"></textarea>
      <label>Nom affiché (pseudo)</label><input id="pfA" style="width:100%;padding:8px" maxlength="40" value="${esc(C.store.get("ac_pseudo", ""))}" placeholder="ex. JJ de l'atelier">
      <label>À qui ?</label>
      <label style="display:block;margin:4px 0"><input type="radio" name="pfQui" value="tous" checked> Tous les utilisateurs de l'appli</label>
      <label style="display:block;margin:4px 0"><input type="radio" name="pfQui" value="amis"> Seulement des amis choisis</label>
      <div id="pfAmisBox" style="display:none;margin:4px 0 8px 22px"></div>
      <label style="display:block;margin:8px 0"><input type="checkbox" id="pfMail"> On peut me contacter par mail (${esc(a.email)} sera visible sur ce partage)</label>
      <label>Fichiers (${pf ? "5 Mo maxi chacun, 20 Mo par partage ; plus gros : annoncés « sur demande » et envoyés par mail" : "espace commun plein : fichiers annoncés « sur demande » et envoyés par mail"})</label><input type="file" id="pfF" multiple style="width:100%;padding:8px">
      ${C.projets && C.projets().length ? `<label>Ou joindre un de mes projets (fichier .atelier.json : sans ton Wi-Fi, ni tes noms secrets, ni tes photos)</label><select id="pfP" style="width:100%;padding:8px"><option value="">— choisir un projet —</option>${C.projets().map((p, i) => `<option value="${i}">${esc(C.nomProjet(p))}</option>`).join("")}</select>` : ""}
      <div id="pfL" class="muted"></div>
      <label>Licence</label><select id="pfLic" style="width:100%;padding:8px">${LIC.map((l) => `<option value="${l[0]}">${esc(l[1])}</option>`).join("")}</select>
      <label style="display:block;margin:10px 0"><input type="checkbox" id="pfDroit"> Je certifie avoir le droit de partager ces fichiers (créés par moi ou libres de droits) et qu'ils ne contiennent aucune donnée personnelle d'autrui.</label>
      <div class="btns"><button class="btn" id="pfGo">Publier</button></div><div id="pfM" class="muted"></div></div>`;
    el.querySelector("#paRet").onclick = () => render(el, C);
    const coches = new Set();
    const majAmis = () => { const bx = el.querySelector("#pfAmisBox"), L = amis();
      bx.innerHTML = (L.length ? L.map((x) => `<label style="display:block;margin:3px 0"><input type="checkbox" data-pfami="${esc(x.email)}" ${coches.has(x.email) ? "checked" : ""}> ${esc(x.nom)} <span class="muted" style="font-size:13px">${esc(x.email)}</span></label>`).join("") : `<p class="muted" style="margin:2px 0">Pas encore d'ami : ajoute son adresse mail (celle de son compte Atelier).</p>`)
        + `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"><input id="amMail" type="email" placeholder="adresse mail de son compte" style="flex:2;min-width:170px;padding:6px"><input id="amNom" placeholder="nom" maxlength="40" style="flex:1;min-width:90px;padding:6px"><button class="btn sec" id="amAdd">Ajouter</button></div><div id="amMsg" class="muted"></div>`;
      bx.querySelectorAll("[data-pfami]").forEach((c) => c.onchange = () => { if (c.checked) coches.add(c.dataset.pfami); else coches.delete(c.dataset.pfami); });
      bx.querySelector("#amAdd").onclick = () => { const e = G.SYNC.net(bx.querySelector("#amMail").value), r = ajouteAmi(e, bx.querySelector("#amNom").value); if (r) { bx.querySelector("#amMsg").textContent = r; return; } coches.add(e); majAmis(); }; };
    el.querySelectorAll("[name=pfQui]").forEach((r) => r.onchange = () => { const amisOn = el.querySelector("[name=pfQui]:checked").value === "amis"; el.querySelector("#pfAmisBox").style.display = amisOn ? "block" : "none"; if (amisOn) majAmis(); });
    const majL = () => { const L = el.querySelector("#pfL"); L.innerHTML = FICH.map((f, k) => `• ${esc(f.nom)} (${mo(f.taille)})${f.projet ? " — projet de l'appli, sans tes secrets" : ""}${f.propre ? " — 🔒 nettoyé avant l'envoi : Wi-Fi, noms secrets et clés remplacés par des exemples" : ""}${f.demande ? ` — ${f.taille > pf ? "plus de " + mo(pf || 5 * MO) : "les 20 Mo du partage sont atteints"} : annoncé « sur demande », envoyé par mail` : ""}${f.refuse === "sauvegarde" ? " — sauvegarde complète de tes données : elle ne se partage pas" : f.refuse ? " — format refusé" : ""}${f.projet ? ` <a href="#" data-pfx="${k}">retirer</a>` : ""}`).join("<br>");
      L.querySelectorAll("[data-pfx]").forEach((a) => a.onclick = (ev) => { ev.preventDefault(); FICH.splice(Number(a.dataset.pfx), 1); recalc(); majL(); }); };
    // chaque fichier ≤ 5 Mo va dans l'espace commun tant que le partage reste sous 20 Mo ; les autres sont « sur demande »
    const recalc = () => { let cumul = 0; FICH.forEach((f) => { if (f.refuse) { f.demande = false; return; } f.demande = !pf || f.taille > pf || cumul + f.taille > PAR_PARTAGE; if (!f.demande) cumul += f.taille; }); };
    el.querySelector("#pfF").onchange = async (e) => { for (let i = FICH.length - 1; i >= 0; i--) if (!FICH[i].projet) FICH.splice(i, 1); for (const f of e.target.files) FICH.push(await prepare(f)); recalc(); majL(); };
    const sel = el.querySelector("#pfP"); if (sel) sel.onchange = () => { const p = C.projets()[Number(sel.value)]; sel.value = ""; if (!p) return;
      const q = C.pourPartage(p), b = new TextEncoder().encode(JSON.stringify({ format: "atelier-createur-projet", version: 2, projet: q })), nom = C.nomCourt(p).replace(/[^\wÀ-ÿ]+/g, "_") + ".atelier.json";
      if (FICH.some((f) => f.projet && f.nom === nom)) { majL(); return; }
      FICH.push({ nom, taille: b.length, data: b.buffer, projet: p });
      const T = el.querySelector("#pfT"); if (!T.value.trim()) T.value = C.nomProjet(p).slice(0, 120);
      const cat = p.type === "elec" ? "Électronique / KiCad" : p.type === "tour2" ? "Tournage" : ""; if (cat) el.querySelector("#pfC").value = cat;
      const D = el.querySelector("#pfD"); if (!D.value.trim()) D.value = ((p.nom ? "D'après « " + p.titre + " » (Atelier Créateur).\n" : "") + (q.evol || []).filter((x) => !/^Renommé/.test(x.quoi)).slice(-6).map((x) => "• " + x.quoi).join("\n")).slice(0, 4000);
      recalc(); majL(); };
    el.querySelector("#pfGo").onclick = async () => {
      const M = el.querySelector("#pfM"), t = el.querySelector("#pfT").value.trim(), auteur = el.querySelector("#pfA").value.trim(), mail = el.querySelector("#pfMail").checked;
      if (!t) { M.textContent = "Donne un titre."; return; } if (!el.querySelector("#pfDroit").checked) { M.textContent = "Coche la case sur les droits de partage."; return; }
      const prive = el.querySelector("[name=pfQui]:checked").value === "amis", pour = prive ? [...coches].filter((e) => amis().some((x) => x.email === e)).slice(0, 20) : [];
      if (prive && !pour.length) { M.textContent = "Coche au moins un ami (ou ajoute-le avec son adresse mail)."; return; }
      const sv = FICH.filter((f) => f.refuse === "sauvegarde"); if (sv.length) { M.textContent = "« " + sv.map((f) => f.nom).join(", ") + " » est une sauvegarde complète de tes données : elle ne se partage pas. Pour partager un projet : « Joindre un de mes projets » ci-dessus (ou Mes projets › le projet › Partager ce projet)."; return; }
      const ok = FICH.filter((f) => !f.refuse); if (FICH.some((f) => f.refuse)) { M.textContent = "Format refusé : " + FICH.filter((f) => f.refuse).map((f) => f.nom).join(", ") + " (formats acceptés dans l'aide en bas de page)."; return; }
      if (ok.some((f) => f.demande) && !mail) { M.textContent = "Un fichier est trop gros pour l'espace commun : coche « me contacter par mail » pour qu'on puisse te le demander, ou retire-le."; return; }
      C.store.set("ac_pseudo", auteur); M.innerHTML = `<span class="spin"></span>Préparation…`;
      try {
        ok.forEach((f) => { if (f.projet && typeof f.projet === "object") { const b = new TextEncoder().encode(JSON.stringify({ format: "atelier-createur-projet", version: 2, projet: C.pourPartage(f.projet) })); f.data = b.buffer; f.taille = b.length; } });
        const fich = []; for (const f of ok) fich.push({ nom: f.nom, taille: f.taille, data: f.demande ? null : f.data || await f.file.arrayBuffer(), demande: f.demande });
        const meta = { titre: t, cat: el.querySelector("#pfC").value, desc: el.querySelector("#pfD").value.trim(), auteur: auteur || "anonyme", contact: mail ? a.email : "", licence: el.querySelector("#pfLic").value, public: !prive, pour,
          taille: fich.filter((f) => !f.demande).reduce((s, f) => s + f.taille, 0), fichiers: fich.map((f) => ({ nom: f.nom, taille: f.taille, demande: !!f.demande, n: f.data ? Math.ceil(Math.ceil(f.taille / 3) * 4 / MORCEAU) || 1 : 0 })) };
        await publier(meta, fich, (x) => { M.textContent = x; });
        CACHE = null; C.toast(prive ? "✔ Partagé avec " + pour.map(nomAmi).join(", ") : "✔ Projet partagé avec tout le monde"); render(el, C);
      } catch (e) { M.textContent = "Échec : " + e.message; }
    };
  }
  function aideHTML(esc) {
    const g = {}; Object.keys(FORMATS).forEach((k) => { const n = FORMATS[k][1]; (g[n] = g[n] || []).push("." + k); });
    return `<details class="panel" style="margin-top:12px"><summary><b>Formats acceptés et logiciels gratuits pour les ouvrir</b></summary><ul style="font-size:14px">${Object.keys(g).map((n) => `<li><b>${esc(g[n].join(" "))}</b> : ${esc(n)}</li>`).join("")}</ul>
      <p class="muted" style="font-size:13px"><b>Convertir un format :</b> DWG ↔ DXF avec ODA File Converter (gratuit) ; STEP → STL avec FreeCAD ; DXF → PDF/SVG avec LibreCAD ou Inkscape ; tableurs avec LibreOffice. Les fichiers de CAO sont binaires : une IA ne sait pas les convertir de façon fiable, mais elle peut t'expliquer la procédure dans ces logiciels. Programmes (.exe, .apk, scripts…) refusés pour la sécurité de tous.</p>
      <p class="muted" style="font-size:13px"><b>Espace commun :</b> 1 Go gratuit partagé par tous. Jusqu'à 5 Mo par fichier et 20 Mo par partage. Plus gros : le fichier est annoncé « sur demande » ; celui qui le veut clique « Demander par mail » et l'auteur l'envoie directement (WeTransfer, SwissTransfer, Drive…). Quand l'espace commun est plein à 90 %, tous les nouveaux fichiers passent « sur demande ».</p></details>`;
  }
  async function nouveautes(ctx) {
    const S = G.SYNC; if (!S || !S.configure() || !S.auth() || navigator.onLine === false) return null;
    const st = ctx.store.get("ac_partage_nouv", {}) || {}; if (st.t && Date.now() - st.t < 3 * 3600e3) return st;
    const a = S.auth(), vu = Number(ctx.store.get("ac_partage_vu", 0)) || 0;
    try { const L = (await liste()).filter((p) => p.complet !== false && p.uid !== a.uid && (p.date || 0) > vu), pt = L.filter((p) => p.public === false);
      const r = { n: L.length, pt: pt.length, titre: pt[0] ? pt[0].titre : "", de: pt[0] ? pt[0].auteur : "", t: Date.now() }; ctx.store.set("ac_partage_nouv", r); return r;
    } catch (e) { return null; }
  }
  G.PARTAGE = { render, nouveautes, plafond, PAR_PARTAGE, FORMATS, supprimerMesPartages, _test: { enc, dec, champs, lit, publier, liste, telecharger, supprimer } };
})(window);
