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
    heic: ["Photo HEIC (téléphone)", "téléphone ; Windows : extension « HEIF » gratuite du Microsoft Store"], heif: ["Photo HEIC (téléphone)", "téléphone ; Windows : extension « HEIF » gratuite du Microsoft Store"], mp4: ["Vidéo", "téléphone, VLC"], mov: ["Vidéo", "téléphone, VLC"],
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
    if (!r.ok) { const e = (Array.isArray(j) ? j[0] : j || {}).error || {}; throw new Error(e.status === "PERMISSION_DENIED" ? "Accès refusé par Firebase : colle les règles de la version 9.66 dans la console (fichier REGLES_FIRESTORE_a_coller.txt)." : (e.message || "Erreur " + r.status)); }
    return (Array.isArray(j) ? j : []).filter((x) => x.document).map((x) => Object.assign(lit(x.document.fields), { id: x.document.name.split("/").pop() }));
  }
  const monMail = () => { const a = G.SYNC.auth(); return a && a.email ? G.SYNC.net(a.email) : ""; };
  async function liste() {
    // 9.66 : les partages réservés à une adresse ne se lisent qu'avec une adresse vérifiée (règles Firebase)
    const a = G.SYNC.auth(), m = monMail(), ok = !G.SYNC.adresseVerifiee || G.SYNC.adresseVerifiee(), L = await Promise.all([requete("public", "EQUAL", true), m && ok ? requete("pour", "ARRAY_CONTAINS", m) : [], requete("uid", "EQUAL", a.uid)]), M = new Map();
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
  // 9.58 : le signalement nomme aussi la personne (Google Play : signaler les contenus ET les utilisateurs)
  // 9.66 : tailles bornées (les règles Firebase refusent les champs trop longs)
  const borne = (v, n) => String(v == null ? "" : v).slice(0, n);
  async function signaler(p, raison) { await signalement({ type: "partage", partage: p.id, titre: p.titre || "", raison: borne(raison, 500), auteurUid: p.uid || "", auteurNom: p.auteur || "" }); }
  // 9.58 : autre signalement (réponse de l'IA…) : les règles Firebase demandent seulement d'être connecté et d'y mettre son uid
  // 9.66 : champs autorisés et taille maxi de chacun : la même liste est dans les règles Firebase (outils/firebase/regles_firestore_modele.txt)
  const CHAMPS_SIG = { type: 20, partage: 100, titre: 200, raison: 600, auteurUid: 128, auteurNom: 100, outil: 100, extrait: 1100, fournisseur: 60, modele: 100, version: 20, texte: 2100, rapport: 8200, recontact: 5, ecran: 100, canal: 20, sujet: 20, lien: 320 };
  const signalementPropre = (f) => { const o = {}; Object.keys(CHAMPS_SIG).forEach((k) => { if (f && f[k] != null) o[k] = borne(f[k], CHAMPS_SIG[k]); }); return o; };
  async function signalement(f) { const a = G.SYNC && G.SYNC.auth(); if (!a) throw new Error("pas connecté à un compte"); await req("POST", "signalements", { fields: champs(Object.assign(signalementPropre(f), { uid: a.uid, date: Number(f && f.date) || Date.now() })) }); }

  // ---------- écran ----------
  let C = null, CACHE = null, FILTRE = "", Q = "", VUE = "", VU = null, LECTURE = 0;
  // amis (adresse mail de leur compte Atelier + nom), gardés dans les données de l'utilisateur (synchronisées)
  const amis = () => (C.store.get("ac_amis", []) || []).filter((x) => x && x.email);
  // partages qu'on ne veut plus voir (« Retirer de ma liste ») : seulement pour soi, l'auteur et les autres le gardent
  const retires = () => (C.store.get("ac_partage_masques", []) || []).filter((x) => typeof x === "string");
  // 9.58 : règles du partage, exigées par Google Play pour les contenus publiés par les utilisateurs : acceptées avant la première
  // publication (on ne peut pas publier sans), visibles en haut de la page ; personnes bloquées (tous leurs partages masqués chez soi)
  const REGLES_V = 1;
  const REGLES = [
    "Le partage sert à échanger des projets de fabrication : plans, fichiers, photos et conseils.",
    "Interdit : tout contenu illégal ; tout contenu sexuel ; tout ce qui met en scène ou exploite un mineur (signalé aux autorités) ; la violence, la haine, le harcèlement et les menaces ; ce qui pousse à des actes dangereux ou illégaux (armes, explosifs, sécurités contournées…) ; les données personnelles d'autres personnes (adresse, téléphone, photo sans leur accord) ; ce qui est copié sans en avoir le droit (plans, livres, logiciels) ; la publicité, les arnaques et les liens piégés ; les programmes à installer (.exe, .apk, scripts).",
    "Tu ne publies que ce que tu as le droit de partager, et tu restes responsable de ce que tu publies.",
    "Les projets partagés ne sont pas vérifiés par l'appli : prudence avec le 230 V, les outils, la chimie et l'alcool ; vérifie avant de fabriquer.",
    "« Signaler », sur un partage, prévient le modérateur : il supprime ce qui ne respecte pas ces règles, et un compte qui ne les respecte pas peut être supprimé.",
    "« Bloquer cette personne » masque chez toi tous ses partages ; tu peux la débloquer quand tu veux, en bas de la liste.",
  ];
  const reglesHTML = (esc) => `<ol style="padding-left:20px;margin:6px 0">${REGLES.map((r) => `<li style="margin:4px 0">${esc(r)}</li>`).join("")}</ol><p style="margin:4px 0;font-size:13px"><a href="regles.html" data-conf>Règles complètes du partage et de l'IA</a> (aussi publiées sur le site de l'appli)</p>`;
  const reglesOK = () => Number(C.store.get("ac_partage_regles", 0)) >= REGLES_V;
  const bloques = () => (C.store.get("ac_partage_bloques", []) || []).filter((x) => x && typeof x.uid === "string" && x.uid);
  function bloquer(el, uid, nom, oui) {
    const L = bloques().filter((x) => x.uid !== uid); if (oui) L.push({ uid, nom: String(nom || "anonyme").slice(0, 40) }); C.store.set("ac_partage_bloques", L.slice(-200));
    C.store.set("ac_partage_nouv", {});   // la cloche recompte sans (ou avec) cette personne
    C.toast(oui ? "Personne bloquée : ses partages ne s'affichent plus chez toi (pour la débloquer : en bas de la liste)" : "Personne débloquée", 3500); affiche(el);
  }
  const nomAmi = (e) => (amis().find((x) => x.email === e) || {}).nom || e;
  async function copie(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { try { const x = document.createElement("textarea"); x.value = t; x.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(x); x.select(); const ok = document.execCommand("copy"); x.remove(); return ok; } catch (e2) { return false; } } }
  const mailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  function ajouteAmi(email, nom) { const e = G.SYNC.net(email || ""); if (!mailOk(e)) return "Adresse mail invalide."; if (e === monMail()) return "C'est ton adresse."; const L = amis(); if (L.some((x) => x.email === e)) return "Déjà dans tes amis."; L.push({ email: e, nom: String(nom || "").trim().slice(0, 40) || e.split("@")[0] }); C.store.set("ac_amis", L); return ""; }
  const amisHTML = (esc) => `<details class="panel" id="paAmis"><summary><b>Mes amis</b> (${amis().length}) <span class="muted" style="font-size:13px">— pour leur partager un projet à eux seuls</span></summary>
      <p class="muted" style="font-size:13px;margin:6px 0">Ajoute l'adresse mail avec laquelle ton ami se connecte à l'appli (Réglages › Synchronisation). Une autre adresse à lui ne marche pas : il trouve la bonne en haut de son écran Partage. Il n'a rien à accepter : il verra tes partages « Pour toi ».</p>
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
      <p class="muted" style="font-size:13px;margin:4px 0">Pour qu'un ami te partage un projet, il ajoute dans ses amis l'adresse de ton compte : <b>${esc(S.auth().email || "")}</b> · <a href="#" id="paMoi">copier</a></p>
      ${S.adresseVerifiee && !S.adresseVerifiee() ? `<div class="note" id="paVerif"><b>📧 Vérifie ton adresse mail</b> pour voir les projets qu'un ami t'a réservés : c'est la preuve que cette adresse est bien la tienne. Un mail de vérification t'a été envoyé à la création du compte (regarde aussi dans les indésirables) : ouvre le lien, puis touche « J'ai cliqué sur le lien ».<div class="btns" style="margin:6px 0 0"><button class="btn" id="paVerifOk">J'ai cliqué sur le lien</button><button class="btn sec" id="paVerifMail">Renvoyer le mail</button></div><div class="muted" id="paVerifMsg" aria-live="polite"></div></div>` : ""}
      <details class="panel" id="paRegles" style="padding:8px 12px"><summary><b>Règles du partage</b> <span class="muted" style="font-size:13px">(à respecter pour publier)</span></summary>${reglesHTML(esc)}</details>
      <div class="btns"><button class="btn" id="paNew">+ Partager un projet</button><button class="btn sec" id="paMaj">Actualiser</button></div>
      <div class="chips" id="paVue" style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">${[["", "Tout"], ["nv", "Nouveautés"], ["moi", "Pour moi"], ["miens", "Mes partages"]].map((v) => `<button class="btn ${VUE === v[0] ? "" : "sec"}" style="padding:4px 12px" data-vue="${v[0]}">${v[1]}</button>`).join("")}</div>
      <div class="panel" style="padding:8px"><input id="paQ" aria-label="Rechercher dans les partages" placeholder="Rechercher (titre, mot, format…)" value="${esc(Q)}" style="width:100%;padding:8px"><select id="paCat" aria-label="Catégorie" style="width:100%;padding:8px;margin-top:6px"><option value="">Toutes les catégories</option>${CATS.map((c) => `<option ${FILTRE === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>
      <div id="paEsp" class="muted"></div><div id="paList"><p class="muted"><span class="spin"></span>Chargement…</p></div>${amisHTML(esc)}${aideHTML(esc)}
      <label class="muted" style="display:block;margin-top:14px;font-size:13px"><input type="checkbox" id="paMod" ${ctx.store.get("ac_moderateur", false) ? "checked" : ""}> Mode modérateur (afficher « Supprimer » sur tous les partages — seul le compte modérateur déclaré dans les règles Firebase peut réellement supprimer)</label>`;
    el.querySelector("#paNew").onclick = () => formulaire(el);
    if (el.querySelector("#paVerif")) {
      const vm = el.querySelector("#paVerifMsg");
      el.querySelector("#paVerifOk").onclick = async () => { vm.textContent = "Vérification…"; try { if (await S.verifierAdresse()) { CACHE = null; C.toast("📧 Adresse vérifiée : les partages qui te sont réservés s'affichent", 3500); render(el, ctx); } else vm.textContent = "Pas encore vérifiée : ouvre le lien du mail (regarde aussi dans les indésirables), puis réessaie."; } catch (e) { vm.textContent = e.message || String(e); } };
      el.querySelector("#paVerifMail").onclick = async () => { vm.textContent = "Envoi…"; try { await S.envoyerVerification(); vm.textContent = "Mail envoyé à " + (S.auth().email || "ton adresse") + "."; } catch (e) { vm.textContent = "Envoi impossible : " + (e.message || e); } };
    }
    el.querySelector("#paMaj").onclick = () => { CACHE = null; render(el, ctx); };
    el.querySelector("#paQ").oninput = (e) => { Q = e.target.value; affiche(el); };
    el.querySelector("#paCat").onchange = (e) => { FILTRE = e.target.value; affiche(el); };
    el.querySelector("#paMod").onchange = (e) => { ctx.store.set("ac_moderateur", e.target.checked); affiche(el); };
    el.querySelectorAll("[data-vue]").forEach((b) => b.onclick = () => { VUE = b.dataset.vue; el.querySelectorAll("[data-vue]").forEach((x) => x.classList.toggle("sec", x !== b)); affiche(el); });
    bindAmis(el, () => { render(el, ctx); const d = el.querySelector("#paAmis"); if (d) d.open = true; });
    const vu = () => { ctx.store.set("ac_partage_vu", Date.now()); ctx.store.set("ac_partage_nouv", { n: 0, t: Date.now() }); if (ctx.majMenu) ctx.majMenu(); };
    const moi = el.querySelector("#paMoi"); if (moi) moi.onclick = (ev) => { ev.preventDefault(); copie(S.auth().email || "").then((ok) => ctx.toast(ok ? "Adresse copiée : envoie-la à ton ami" : "Copie impossible : recopie l'adresse à la main")); };
    // la liste est relue à chaque visite (sur un téléphone, l'appli reste ouverte des jours) ; l'ancienne s'affiche en attendant
    if (CACHE) affiche(el);
    const n = ++LECTURE, ici = () => n === LECTURE && el.querySelector("#paList");
    liste().then((L) => { if (!ici()) return; CACHE = L; const R = retires(), R2 = R.filter((id) => L.some((p) => p.id === id)); if (R2.length !== R.length) ctx.store.set("ac_partage_masques", R2); affiche(el); vu(); }).catch((e) => { if (!ici()) return;
      if (CACHE) el.querySelector("#paList").insertAdjacentHTML("afterbegin", `<p class="muted">⚠ Liste pas actualisée : ${esc(e.message)}</p>`); else el.querySelector("#paList").innerHTML = `<p class="muted">${esc(e.message)}</p>`; });
  }
  const utilise = () => (CACHE || []).reduce((t, p) => t + (p.taille || 0), 0);
  function affiche(el) {
    const esc = C.esc, a = G.SYNC.auth(), mod = C.store.get("ac_moderateur", false), u = utilise(), pf = plafond(u);
    el.querySelector("#paEsp").innerHTML = `Espace commun utilisé : ${mo(u)} sur 1 Go · taille maxi par fichier en ce moment : <b>${pf ? mo(pf) + " (20 Mo par partage)" : "envoi direct par mail uniquement (espace presque plein)"}</b>`;
    const q = Q.trim().toLowerCase();
    const nouveau = (p) => p.uid !== a.uid && (p.date || 0) > VU, pourMoi = (p) => p.public === false && p.uid !== a.uid, R = new Set(retires()), BL = bloques(), BS = new Set(BL.map((x) => x.uid));
    const nR = (CACHE || []).filter((p) => R.has(p.id)).length, voirR = VUE === "retires";
    const piedR = nR ? `<p class="muted" style="font-size:13px;margin:8px 0">${voirR ? `${nR} partage${nR > 1 ? "s" : ""} retiré${nR > 1 ? "s" : ""} de ta liste · <a href="#" data-vuer="">revenir à la liste</a>` : `${nR} partage${nR > 1 ? "s" : ""} retiré${nR > 1 ? "s" : ""} de ta liste · <a href="#" data-vuer="retires">les revoir</a>`}</p>` : "";
    const piedB = BL.length ? `<p class="muted" style="font-size:13px;margin:8px 0">Personne${BL.length > 1 ? "s" : ""} bloquée${BL.length > 1 ? "s" : ""} : ${BL.map((x) => `${esc(x.nom)} (<a href="#" data-debl="${esc(x.uid)}">débloquer</a>)`).join(" · ")}</p>` : "";
    const L = (CACHE || []).filter((p) => p.complet !== false && !(p.uid !== a.uid && BS.has(p.uid)) && R.has(p.id) === voirR && (!FILTRE || p.cat === FILTRE) && (VUE !== "nv" || nouveau(p)) && (VUE !== "moi" || pourMoi(p)) && (VUE !== "miens" || p.uid === a.uid) && (!q || [p.titre, p.desc, p.cat, p.auteur, (p.fichiers || []).map((f) => f.nom).join(" ")].join(" ").toLowerCase().includes(q)));
    const lienR = () => { el.querySelectorAll("[data-vuer]").forEach((x) => x.onclick = (ev) => { ev.preventDefault(); VUE = x.dataset.vuer; el.querySelectorAll("[data-vue]").forEach((b) => b.classList.toggle("sec", b.dataset.vue !== VUE)); affiche(el); });
      el.querySelectorAll("[data-debl]").forEach((x) => x.onclick = (ev) => { ev.preventDefault(); bloquer(el, x.dataset.debl, "", false); }); };
    if (!L.length) { el.querySelector("#paList").innerHTML = `<p class="muted">${(CACHE || []).length ? "Aucun partage ne correspond." : "Aucun partage pour l'instant : sois le premier !"}</p>` + piedR + piedB; lienR(); return; }
    const qui = (p) => p.uid === a.uid ? (p.public === false ? `<span class="pa-b am">🔒 Amis : ${esc((p.pour || []).map(nomAmi).join(", "))}</span>` : `<span class="pa-b pu">Public</span>`) : pourMoi(p) ? `<span class="pa-b pt">🔒 Pour toi</span>` : "";
    el.querySelector("#paList").innerHTML = L.map((p) => `<div class="panel" data-pid="${esc(p.id)}">${nouveau(p) ? `<span class="pa-b nv">Nouveau</span> ` : ""}${qui(p)} <b>${esc(p.titre)}</b> <span class="muted">· ${esc(p.cat || "")} · par ${esc(p.auteur || "anonyme")} · ${new Date(p.date || 0).toLocaleDateString("fr-FR")}</span>
      ${p.desc ? `<p style="white-space:pre-wrap;margin:6px 0">${esc(p.desc)}</p>` : ""}
      <ul style="margin:6px 0;padding-left:18px">${(p.fichiers || []).map((f, k) => { const fo = FORMATS[ext(f.nom)]; return `<li><b>${esc(f.nom)}</b> (${mo(f.taille || 0)}) ${f.demande ? `<span class="muted">— trop gros pour l'espace commun : disponible sur demande auprès de l'auteur${p.contact ? " (bouton « Demander par mail » ci-dessous)" : ""}</span>` : `<button class="btn sec" style="padding:3px 10px;font-size:14px" data-dl="${k}">Télécharger</button>${/\.atelier\.json$/i.test(f.nom) && C.ajouteRecu ? ` <button class="btn" style="padding:3px 10px;font-size:14px" data-imp="${k}">📥 Ajouter à mes projets</button>` : ""}`}${fo ? `<br><span class="muted" style="font-size:13px">${esc(fo[0])} — s'ouvre avec : ${esc(fo[1])}</span>` : ""}</li>`; }).join("")}</ul>
      <p class="muted" style="font-size:13px;margin:4px 0">Licence : ${esc((LIC.find((l) => l[0] === p.licence) || ["", p.licence || "non précisée"])[1])}</p>
      <div class="btns">${p.contact ? (() => { const dem = (p.fichiers || []).filter((f) => f.demande).map((f) => f.nom); return `<a class="btn sec" href="mailto:${esc(p.contact)}?subject=${encodeURIComponent("Atelier Créateur — ton partage « " + (p.titre || "") + " »")}${dem.length ? "&body=" + encodeURIComponent("Bonjour,\n\nJ'ai vu ton partage « " + (p.titre || "") + " » dans Atelier Créateur. Pourrais-tu m'envoyer " + (dem.length > 1 ? "les fichiers suivants" : "le fichier") + " : " + dem.join(", ") + " ? (par exemple avec un lien WeTransfer, SwissTransfer ou Drive)\n\nMerci !") : ""}">${dem.length ? "Demander par mail" : "Contacter l'auteur par mail"}</a>`; })() : ""}${p.uid !== a.uid ? (voirR ? `<button class="btn sec" data-ret="0">Remettre dans ma liste</button>` : `<button class="btn sec" data-ret="1" title="Il ne s'affiche plus chez toi ; l'auteur et les autres le gardent">Retirer de ma liste</button>`) : ""}${p.uid === a.uid || mod ? `<button class="btn sec" data-del="1">Supprimer</button>` : `<button class="btn sec" data-sig="1">Signaler</button>`}${p.uid !== a.uid && p.uid ? `<button class="btn sec" data-bloq="1" title="Masque chez toi tous les partages de cette personne">Bloquer cette personne</button>` : ""}</div><div class="muted" data-msg="1"></div></div>`).join("") + piedR + piedB;
    lienR();
    el.querySelectorAll("[data-pid]").forEach((box) => { const p = L.find((x) => x.id === box.dataset.pid), M = box.querySelector("[data-msg]");
      box.querySelectorAll("[data-imp]").forEach((b) => b.onclick = async () => { const k = Number(b.dataset.imp);
        try { const s = await telecharger(p, k, (t) => { M.textContent = t; }), bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
          const o = JSON.parse(new TextDecoder().decode(u).replace(/^\ufeff/, "")); if (!o || o.format !== "atelier-createur-projet" || !o.projet) throw new Error("ce n'est pas un projet de l'appli");
          if (!o.projet.partage || !o.projet.partage.de) o.projet.partage = Object.assign({}, o.projet.partage || {}, { de: p.auteur && p.auteur !== "anonyme" ? p.auteur : "" });
          const q = C.ajouteRecu(o.projet); M.innerHTML = `✔ Ajouté à Mes projets : « ${C.esc(C.nomProjet(q))} »${C.voirProjet ? ` — <a href="#" data-voirq="1">l'ouvrir</a>` : ""}${p.uid !== a.uid && !voirR ? ` · <a href="#" data-retq="1">le retirer de cette liste</a>` : ""}`; C.toast("📥 Projet ajouté à Mes projets", 3000);
          const v = M.querySelector("[data-voirq]"); if (v) v.onclick = (ev) => { ev.preventDefault(); C.voirProjet(q.uid); };
          const rq = M.querySelector("[data-retq]"); if (rq) rq.onclick = (ev) => { ev.preventDefault(); retirer(el, p.id, true); };
        } catch (e) { M.textContent = "Ajout impossible : " + e.message; } });
      box.querySelectorAll("[data-dl]").forEach((b) => b.onclick = async () => { const k = Number(b.dataset.dl), f = p.fichiers[k]; try { const s = await telecharger(p, k, (t) => { M.textContent = t; }); M.textContent = ""; await enregistre(f.nom, s, M); } catch (e) { M.textContent = e.message; } });
      const rt = box.querySelector("[data-ret]"); if (rt) rt.onclick = () => retirer(el, p.id, rt.dataset.ret === "1");
      const d = box.querySelector("[data-del]"); if (d) d.onclick = async () => { if (!confirm("Supprimer définitivement « " + p.titre + " » et ses fichiers du partage ?")) return; M.innerHTML = `<span class="spin"></span>Suppression…`; try { await supprimer(p); CACHE = CACHE.filter((x) => x.id !== p.id); C.toast("Partage supprimé"); affiche(el); } catch (e) { M.textContent = e.message; } };
      const sg = box.querySelector("[data-sig]"); if (sg) sg.onclick = async () => { const r = prompt("Pourquoi signaler ce partage ? (contenu illégal, copié, dangereux, hors sujet…)"); if (r == null) return; try { await signaler(p, r); M.innerHTML = `Merci : le signalement est transmis au modérateur.${p.uid !== a.uid ? ` Tu peux aussi <a href="#" data-bloq2="1">bloquer cette personne</a>.` : ""}`; const b2 = M.querySelector("[data-bloq2]"); if (b2) b2.onclick = (ev) => { ev.preventDefault(); bloquer(el, p.uid, p.auteur, true); }; } catch (e) { M.textContent = e.message; } };
      const bq = box.querySelector("[data-bloq]"); if (bq) bq.onclick = () => { if (!confirm("Bloquer « " + (p.auteur || "anonyme") + " » ? Tous ses partages seront masqués chez toi (tu pourras la débloquer en bas de la liste).")) return; bloquer(el, p.uid, p.auteur, true); }; });
  }
  function retirer(el, id, oui) {
    const R = retires().filter((x) => x !== id); if (oui) R.push(id); C.store.set("ac_partage_masques", R.slice(-500));
    C.toast(oui ? "Retiré de ta liste (pour le revoir : en bas de la liste)" : "Remis dans ta liste", 3000); affiche(el);
  }
  async function enregistre(nom, s, M) {
    const SF = G.SAVEFILE; if (SF && SF.isNative()) { await SF.natif(nom, s, null, M); return; }
    const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const blob = new Blob([u], { type: "application/octet-stream" }); if (SF) await SF.web(nom, blob, M); else { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom; a.click(); }
  }
  // fichier choisi pour un partage : un texte (.ino, .txt, .json…) est nettoyé (Wi-Fi, noms secrets, clés) ; une sauvegarde complète est refusée
  const TEXTE = ["ino", "txt", "md", "csv", "json"], PHOTO = ["jpg", "jpeg", "webp", "png"];
  // photo : redessinée en JPEG (2 560 px de côté au plus) ; les infos cachées de l'appareil (position GPS, date…) disparaissent.
  // Un PNG (plan, capture) n'est transformé que s'il est lourd (plus de 1,5 Mo) : le JPEG abîmerait les traits fins.
  async function photoPreparee(f, x) {
    if (typeof createImageBitmap !== "function" || (x === "png" && f.size <= 1.5 * MO)) return null;
    let bm; try { bm = await createImageBitmap(f, { imageOrientation: "from-image" }); } catch (e) { try { bm = await createImageBitmap(f); } catch (e2) { return null; } }
    const k = Math.min(1, 2560 / Math.max(bm.width, bm.height)), w = Math.max(1, Math.round(bm.width * k)), h = Math.max(1, Math.round(bm.height * k));
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(bm, 0, 0, w, h); if (bm.close) bm.close();
    const b = await new Promise((ok) => cv.toBlob(ok, "image/jpeg", 0.88)); if (!b || !b.size) return null;
    return { data: await b.arrayBuffer(), taille: b.size, nom: f.name.replace(/\.[a-z0-9]+$/i, "") + ".jpg" };
  }
  async function prepare(f) {
    const x = ext(f.name), o = { nom: f.name, taille: f.size, refuse: !FORMATS[x], file: f, cle: f.name + "|" + f.size };
    if (!o.refuse && PHOTO.includes(x)) { const r = await photoPreparee(f, x); if (r) Object.assign(o, r, { photo: f.size }); return o; }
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
      <label>Fichiers : ajoute-les un par un ou plusieurs d'un coup (${pf ? "5 Mo maxi chacun, 20 Mo par partage ; les photos sont réduites toutes seules ; plus gros : annoncés « sur demande » et envoyés par mail" : "espace commun plein : fichiers annoncés « sur demande » et envoyés par mail"})</label><input type="file" id="pfF" multiple style="width:100%;padding:8px">
      ${C.projets && C.projets().length ? `<label>Ou joindre un de mes projets (fichier .atelier.json : sans ton Wi-Fi, ni tes noms secrets, ni tes photos)</label><select id="pfP" style="width:100%;padding:8px"><option value="">— choisir un projet —</option>${C.projets().map((p, i) => `<option value="${i}">${esc(C.nomProjet(p))}</option>`).join("")}</select>` : ""}
      <div id="pfL" class="muted"></div>
      <label>Licence</label><select id="pfLic" style="width:100%;padding:8px">${LIC.map((l) => `<option value="${l[0]}">${esc(l[1])}</option>`).join("")}</select>
      <label style="display:block;margin:10px 0"><input type="checkbox" id="pfDroit"> Je certifie avoir le droit de partager ces fichiers (créés par moi ou libres de droits) et qu'ils ne contiennent aucune donnée personnelle d'autrui.</label>
      ${reglesOK() ? "" : `<div class="note" id="pfReglesBox" style="margin:8px 0"><b>Règles du partage</b>${reglesHTML(esc)}<label style="display:block;margin:6px 0 0"><input type="checkbox" id="pfRegles"> J'ai lu et j'accepte les règles du partage</label></div>`}
      <div class="btns"><button class="btn" id="pfGo">Publier</button></div><div id="pfM" class="muted"></div></div>`;
    el.querySelector("#paRet").onclick = () => render(el, C);
    const coches = new Set();
    const majAmis = () => { const bx = el.querySelector("#pfAmisBox"), L = amis();
      bx.innerHTML = (L.length ? L.map((x) => `<label style="display:block;margin:3px 0"><input type="checkbox" data-pfami="${esc(x.email)}" ${coches.has(x.email) ? "checked" : ""}> ${esc(x.nom)} <span class="muted" style="font-size:13px">${esc(x.email)}</span></label>`).join("") : `<p class="muted" style="margin:2px 0">Pas encore d'ami : ajoute son adresse mail (celle de son compte Atelier).</p>`)
        + `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"><input id="amMail" type="email" placeholder="adresse mail de son compte" style="flex:2;min-width:170px;padding:6px"><input id="amNom" placeholder="nom" maxlength="40" style="flex:1;min-width:90px;padding:6px"><button class="btn sec" id="amAdd">Ajouter</button></div><div id="amMsg" class="muted"></div>`;
      bx.querySelectorAll("[data-pfami]").forEach((c) => c.onchange = () => { if (c.checked) coches.add(c.dataset.pfami); else coches.delete(c.dataset.pfami); });
      bx.querySelector("#amAdd").onclick = () => { const e = G.SYNC.net(bx.querySelector("#amMail").value), r = ajouteAmi(e, bx.querySelector("#amNom").value); if (r) { bx.querySelector("#amMsg").textContent = r; return; } coches.add(e); majAmis(); }; };
    el.querySelectorAll("[name=pfQui]").forEach((r) => r.onchange = () => { const amisOn = el.querySelector("[name=pfQui]:checked").value === "amis"; el.querySelector("#pfAmisBox").style.display = amisOn ? "block" : "none"; if (amisOn) majAmis(); });
    const majL = () => { const L = el.querySelector("#pfL"); L.innerHTML = FICH.map((f, k) => `• ${esc(f.nom)} (${mo(f.taille)})${f.projet ? " — projet de l'appli, sans tes secrets" : ""}${f.propre ? " — 🔒 nettoyé avant l'envoi : Wi-Fi, noms secrets et clés remplacés par des exemples" : ""}${f.demande ? ` — ${f.taille > pf ? "plus de " + mo(pf || 5 * MO) : "les 20 Mo du partage sont atteints"} : annoncé « sur demande », envoyé par mail` : ""}${f.photo ? ` — 📷 photo prête pour l'envoi${f.photo > f.taille * 1.2 ? " (au lieu de " + mo(f.photo) + ")" : ""}, sans la position GPS` : ""}${f.refuse === "sauvegarde" ? " — sauvegarde complète de tes données : elle ne se partage pas" : f.refuse ? " — format refusé (voir les formats acceptés en bas de page)" : ""} <a href="#" data-pfx="${k}">retirer</a>`).join("<br>");
      L.querySelectorAll("[data-pfx]").forEach((a) => a.onclick = (ev) => { ev.preventDefault(); FICH.splice(Number(a.dataset.pfx), 1); recalc(); majL(); }); };
    // chaque fichier ≤ 5 Mo va dans l'espace commun tant que le partage reste sous 20 Mo ; les autres sont « sur demande »
    const recalc = () => { let cumul = 0; FICH.forEach((f) => { if (f.refuse) { f.demande = false; return; } f.demande = !pf || f.taille > pf || cumul + f.taille > PAR_PARTAGE; if (!f.demande) cumul += f.taille; }); };
    // les fichiers s'ajoutent à ceux déjà choisis (sur un téléphone, on les choisit souvent un par un) ; le même fichier n'est pris qu'une fois
    el.querySelector("#pfF").onchange = async (e) => { const inp = e.target, L = [...inp.files]; if (!L.length) return; el.querySelector("#pfL").insertAdjacentHTML("beforeend", `<div id="pfPrep"><span class="spin"></span>Préparation de ${L.length > 1 ? L.length + " fichiers" : "« " + esc(L[0].name) + " »"}…</div>`);
      for (const f of L) { if (FICH.some((x) => x.cle === f.name + "|" + f.size)) continue; FICH.push(await prepare(f)); }
      inp.value = ""; recalc(); majL(); };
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
      if (!reglesOK()) { const rg = el.querySelector("#pfRegles"); if (!rg || !rg.checked) { M.textContent = "Lis et accepte les règles du partage (case en bas du formulaire) pour publier."; return; } C.store.set("ac_partage_regles", REGLES_V); }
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
        CACHE = null; C.toast(prive ? "✔ Partagé avec " + pour.map(nomAmi).join(", ") + " : à retrouver dans Partage › Pour moi" : "✔ Projet partagé avec tout le monde", 4000); render(el, C);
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
    const st = ctx.store.get("ac_partage_nouv", {}) || {}; if (st.t && Date.now() - st.t < 20 * 60e3) return st;
    const a = S.auth(), vu = Number(ctx.store.get("ac_partage_vu", 0)) || 0;
    try { const R = new Set((ctx.store.get("ac_partage_masques", []) || [])), BS = new Set((ctx.store.get("ac_partage_bloques", []) || []).map((x) => x && x.uid)), L = (await liste()).filter((p) => p.complet !== false && p.uid !== a.uid && !BS.has(p.uid) && (p.date || 0) > vu && !R.has(p.id)), pt = L.filter((p) => p.public === false);
      const r = { n: L.length, pt: pt.length, titre: pt[0] ? pt[0].titre : "", de: pt[0] ? pt[0].auteur : "", t: Date.now() }; ctx.store.set("ac_partage_nouv", r); return r;
    } catch (e) { return null; }
  }
  G.PARTAGE = { render, nouveautes, plafond, PAR_PARTAGE, FORMATS, supprimerMesPartages, signalement, REGLES, CHAMPS_SIG, _test: { enc, dec, champs, lit, publier, liste, telecharger, supprimer, signalementPropre } };
})(window);
