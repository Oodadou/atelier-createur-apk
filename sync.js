/* Synchronisation téléphone ↔ PC par un compte (adresse mail + mot de passe), via Firebase (Authentication + Firestore),
   en appels REST directs (pas de bibliothèque à charger : marche dans l'APK et dans le fichier HTML du PC).
   - L'appli reste 100 % hors ligne : la synchro se fait quand il y a Internet (démarrage, retour en arrière-plan, bouton).
   - Chaque donnée « ac_… » garde l'heure de sa dernière modification sur l'appareil ; à la synchro, la plus récente gagne.
     Si une même donnée a changé des deux côtés depuis la dernière synchro, on fusionne (comme une restauration).
   - Jamais envoyés : la clé API, les identifiants de connexion, les réglages de synchro, les Wi-Fi gardés « seulement sur cet appareil ».
     Les Wi-Fi « dans mon compte » (ac_wifi) sont synchronisés : lisibles seulement par le propriétaire du compte (règles ci-dessous).
   - 9.65 : les suppressions de projets sont synchronisées (ac_suppr : numéro et dates) ; un projet supprimé ne revient plus.
   Règles Firestore à mettre dans la console Firebase (chacun ne voit que ses données) :
     rules_version = '2';
     service cloud.firestore { match /databases/{db}/documents { match /users/{uid}/{doc=**} {
       allow read, write: if request.auth != null && request.auth.uid == uid; } } }               */
(function (G) {
  "use strict";
  const LS = G.localStorage;
  const PRIVEES = new Set(["ac_wifi_local", "ac_key", "ac_key_openai", "ac_key_gemini", "ac_key_mistral", "ac_ia_conso", "ac_apropos_vu", "ac_sync_auth", "ac_sync_t", "ac_sync_last", "ac_sync_cfg", "ac_sync_etat", "ac_sync_invite", "ac_maj", "ac_partage_nouv", "ac_yt", "ac_app_hist", "ac_portes", "ac_ia_signal", "ac_sauv_t", "ac_abri", "ac_premiere", "ac_persist_t", "ac_bug_journal", "ac_bug_envoi", "ac_appli_inst", "ac_corbeille", "ac_contact_envoi"]);   // ac_appli_inst : appli installée sur CET appareil (9.63) ; ac_bug_journal / ac_bug_envoi : journal des erreurs et signalements en attente (9.62) ; ac_portes : journal des portes, gardé dans l'appareil (9.53) ; ac_ia_signal : signalements d'IA en attente (9.58)
  const lit = (k, d) => { try { const v = LS.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const ecritBrut = (k, v) => { try { G.__syncPause = true; LS.setItem(k, JSON.stringify(v)); } finally { G.__syncPause = false; } };
  // configuration du projet Firebase (identifiant + clé web) : intégrée à l'appli ou saisie dans Réglages
  const DEFAUT = { projectId: "atelier-createur", apiKey: "AIzaSyC0qVjZS6zgGMgh6acH5jEj8K4wMqkNDoQ" };  // clé web publique (identifie le projet) : la sécurité vient des règles Firestore
  const cfg = () => { const c = Object.assign({}, DEFAUT), u = lit("ac_sync_cfg", {}) || {}; for (const k in u) if (u[k]) c[k] = u[k]; return c; };
  const configure = () => { const c = cfg(); return !!(c.projectId && c.apiKey); };
  const URLS = () => { const c = cfg(), b = c.base || ""; return {
    auth: (b || "https://identitytoolkit.googleapis.com") + "/v1/accounts:",
    jeton: (b || "https://securetoken.googleapis.com") + "/v1/token?key=" + encodeURIComponent(c.apiKey),
    doc: (b || "https://firestore.googleapis.com") + "/v1/projects/" + encodeURIComponent(c.projectId) + "/databases/(default)/documents/" }; };

  // ---------- heure de modification de chaque donnée ----------
  const marque = (k) => { if (G.__syncPause || !/^ac_/.test(k) || PRIVEES.has(k)) return; const t = lit("ac_sync_t", {}); t[k] = Date.now(); ecritBrut("ac_sync_t", t); planifie(); };
  try {
    const SP = G.Storage && G.Storage.prototype, set0 = SP.setItem, rm0 = SP.removeItem;
    SP.setItem = function (k, v) { const r = set0.call(this, k, v); if (this === LS) marque(String(k)); return r; };
    SP.removeItem = function (k) { const r = rm0.call(this, k); if (this === LS) marque(String(k)); return r; };
  } catch (e) { /* stockage non modifiable : la synchro reste possible, sans l'historique fin */ }

  // ---------- compte ----------
  const auth = () => lit("ac_sync_auth", null);
  const erreurFr = (m) => ({ EMAIL_EXISTS: "Cette adresse a déjà un compte : utilise « Se connecter ».", EMAIL_NOT_FOUND: "Aucun compte avec cette adresse.", INVALID_PASSWORD: "Mot de passe incorrect.", INVALID_LOGIN_CREDENTIALS: "Adresse ou mot de passe incorrect.", INVALID_EMAIL: "Adresse mail invalide.", USER_DISABLED: "Compte désactivé.", TOO_MANY_ATTEMPTS_TRY_LATER: "Trop d'essais : réessaie dans quelques minutes.", OPERATION_NOT_ALLOWED: "Connexion par mail non activée dans le projet Firebase (Authentication › Méthode de connexion › Adresse e-mail/Mot de passe).", PERMISSION_DENIED: "Accès refusé par Firebase.", API_KEY_INVALID: "Clé web Firebase invalide." })[String(m).split(" ")[0]] || (/WEAK_PASSWORD/.test(m) ? "Mot de passe trop court (6 caractères minimum)." : m);
  async function post(url, body, entetes) {
    const r = await fetch(url, { method: "POST", headers: Object.assign({ "content-type": "application/json" }, entetes || {}), body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({})); if (!r.ok) { const m = (j.error && j.error.message) || ("erreur " + r.status), fr = erreurFr(m); throw new Error(fr !== m && /^PERMISSION_DENIED|^API_KEY/.test(m) ? fr + " (détail : " + m.slice(0, 160) + ")" : fr); } return j;
  }
  // 9.66 : adresse vérifiée ou non, lue dans le jeton de connexion (champ email_verified)
  function revendications(jt) { try { const b = String(jt || "").split(".")[1].replace(/-/g, "+").replace(/_/g, "/"); return JSON.parse(decodeURIComponent(escape(atob(b + "===".slice((b.length + 3) % 4))))) || {}; } catch (e) { return {}; } }
  function garde(j, email) { const id = j.idToken || j.id_token, a = { email: j.email || email, uid: j.localId || j.user_id, idToken: id, refresh: j.refreshToken || j.refresh_token, exp: Date.now() + (Number(j.expiresIn || j.expires_in || 3600) - 120) * 1000, verifie: revendications(id).email_verified === true }; ecritBrut("ac_sync_auth", a); return a; }
  const net = (e) => String(e || "").normalize("NFKC").replace(/[\s\u00A0\u200B-\u200D\u2060\uFEFF]/g, "").toLowerCase();   // adresse sans espace ni caractère invisible
  async function creerCompte(email, mdp) { email = net(email); if (!configure()) throw new Error("Synchro pas encore configurée."); const a = garde(await post(URLS().auth + "signUp?key=" + encodeURIComponent(cfg().apiKey), { email, password: mdp, returnSecureToken: true }), email); await envoyerVerification().catch(() => {}); return a; }
  const FR = { "X-Firebase-Locale": "fr" };   // mails de Firebase (vérification, mot de passe oublié) en français
  // 9.66 : mail « vérifie ton adresse » (il faut une adresse vérifiée pour voir les partages réservés à cette adresse)
  async function envoyerVerification() { const a = await jeton(); await post(URLS().auth + "sendOobCode?key=" + encodeURIComponent(cfg().apiKey), { requestType: "VERIFY_EMAIL", idToken: a.idToken }, FR); return true; }
  // après le clic sur le lien du mail : nouveau jeton (il porte alors email_verified) ; renvoie vrai si l'adresse est vérifiée
  async function verifierAdresse() { return (await jeton(true)).verifie; }
  // vraie si le jeton porte email_verified (une session ouverte avant la 9.66 n'a pas encore le champ : il est lu dans le jeton)
  const adresseVerifiee = () => { const a = auth(); return !!a && (a.verifie !== undefined ? a.verifie === true : revendications(a.idToken).email_verified === true); };
  async function connecter(email, mdp) { email = net(email); if (!configure()) throw new Error("Synchro pas encore configurée."); return garde(await post(URLS().auth + "signInWithPassword?key=" + encodeURIComponent(cfg().apiKey), { email, password: mdp, returnSecureToken: true }), email); }
  async function mdpOublie(email) { email = net(email); await post(URLS().auth + "sendOobCode?key=" + encodeURIComponent(cfg().apiKey), { requestType: "PASSWORD_RESET", email }, FR); }
  function deconnecter() { try { G.__syncPause = true; LS.removeItem("ac_sync_auth"); LS.removeItem("ac_sync_last"); } finally { G.__syncPause = false; } }
  async function jeton(force) {
    let a = auth(); if (!a) throw new Error("Pas connecté.");
    if (!force && Date.now() < a.exp) return a;
    const r = await fetch(URLS().jeton, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(a.refresh) });
    const j = await r.json().catch(() => ({})); if (!r.ok) { if (r.status === 400) deconnecter(); throw new Error("Session expirée : reconnecte-toi."); }
    return garde(Object.assign({}, j, { email: a.email }), a.email);
  }

  // ---------- Firestore (document users/{uid} + morceaux) ----------
  const MORCEAU = 300000;   // caractères par document (Firestore : 1 Mo maximum par document)
  async function req(m, chemin, corps) {
    const a = await jeton(); const r = await fetch(URLS().doc + chemin, { method: m, headers: { "content-type": "application/json", authorization: "Bearer " + a.idToken }, body: corps ? JSON.stringify(corps) : undefined });
    if (m === "GET" && r.status === 404) return null;
    const j = await r.json().catch(() => ({})); if (!r.ok) { const e = j.error || {}, fr = erreurFr(e.status || e.message || ("erreur " + r.status)); throw new Error(e.status && e.message && fr !== e.message ? fr + " (détail : " + String(e.message).slice(0, 160) + ")" : fr); } return j;
  }
  const S = (v) => ({ stringValue: String(v) }), I = (v) => ({ integerValue: String(v) });
  async function lireDistant(uid, essai) {
    const m = await req("GET", "users/" + uid); if (!m || !m.fields) return null;
    if (m.fields.supprime) return { supprime: true };   // compte supprimé (voir supprimerCompte)
    const n = Number(m.fields.n.integerValue), ver = m.fields.ver.stringValue; let txt = "";
    for (let i = 0; i < n; i++) { const p = await req("GET", "users/" + uid + "/parts/" + ver + "_" + i);
      if (!p) { if (!essai) return lireDistant(uid, 1);   // 9.65 : un autre appareil venait sans doute d'écrire une nouvelle version : on relit une fois
        throw new Error("Données du compte incomplètes (un morceau manque) : réessaie dans un moment ; si ça continue, répare le compte dans Réglages."); }
      txt += p.fields.d.stringValue; }
    return { ver, maj: Number(m.fields.maj.integerValue), donnees: JSON.parse(txt), appareil: (m.fields.appareil || {}).stringValue || "" };
  }
  async function ecrireDistant(uid, donnees, ancienne) {
    const txt = JSON.stringify(donnees), n = Math.max(1, Math.ceil(txt.length / MORCEAU)), ver = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    for (let i = 0; i < n; i++) await req("PATCH", "users/" + uid + "/parts/" + ver + "_" + i, { fields: { d: S(txt.slice(i * MORCEAU, (i + 1) * MORCEAU)) } });
    await req("PATCH", "users/" + uid, { fields: { n: I(n), ver: S(ver), maj: I(Date.now()), appareil: S(appareil()) } });
    if (ancienne) for (let i = 0; i < ancienne.n; i++) { try { await req("DELETE", "users/" + uid + "/parts/" + ancienne.ver + "_" + i); } catch (e) { /* sans gravité */ } }
  }
  const appareil = () => G.Capacitor && G.Capacitor.isNativePlatform && G.Capacitor.isNativePlatform() ? "téléphone" : "PC";

  // ---------- synchronisation ----------
  function local() { const cles = {}, t = lit("ac_sync_t", {}); for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (!/^ac_/.test(k) || PRIVEES.has(k)) continue; cles[k] = lit(k); if (!t[k]) t[k] = 1; } return { cles, t }; }
  const vide = (v) => v == null || v === "" || (Array.isArray(v) ? !v.length : typeof v === "object" && !Object.keys(v).length);
  let enCours = null, timer = null, bloque = false;   // bloque : suppression du compte en cours
  function planifie() { if (bloque || !auth() || !configure()) return; clearTimeout(timer); timer = setTimeout(() => synchroniser({ auto: true }).catch(() => {}), 15000); }
  async function synchroniser(opt) {
    opt = opt || {}; if (bloque) return { rien: true }; if (enCours) return enCours;
    enCours = (async () => {
      if (!configure()) throw new Error("Synchro pas encore configurée."); const a = await jeton();
      if (opt.auto && G.navigator && G.navigator.onLine === false) return { rien: true };
      let D = await lireDistant(a.uid);
      if (D && D.supprime) {   // compte supprimé depuis un autre appareil : on se déconnecte sans rien renvoyer
        if (!(await compteExiste())) { deconnecter(); throw new Error("Ce compte a été supprimé : cet appareil est déconnecté (ses données restent ici)."); }
        await req("DELETE", "users/" + a.uid); D = null;   // suppression inachevée : le compte existe toujours, on reprend normalement
      }
      const L = local(), dern = Number(lit("ac_sync_last", 0)) || 0;
      const R = D ? D.donnees : { cles: {}, t: {} }, out = { cles: {}, t: {} }; let recus = 0, envoyes = 0;
      const cles = new Set(Object.keys(L.cles).concat(Object.keys(R.cles || {})));
      cles.forEach((k) => { if (PRIVEES.has(k)) return; const tl = L.t[k] || 0, tr = (R.t || {})[k] || 0, vl = L.cles[k], vr = (R.cles || {})[k];
        let v, t;
        if (vr === undefined) { v = vl; t = tl; if (tl > dern) envoyes++; }
        else if (vl === undefined) { v = vr; t = tr; recus++; ecritBrut(k, v); }
        else if (tl > dern && tr > dern && JSON.stringify(vl) !== JSON.stringify(vr)) { v = !vide(vr) && vide(vl) ? vr : vide(vr) ? vl : !dern ? (G.DONNEES ? G.DONNEES.fusionne(k, vl, vr) : vr) : (G.DONNEES ? G.DONNEES.fusionne(k, vr, vl) : (tl >= tr ? vl : vr)); t = Math.max(tl, tr, Date.now()); ecritBrut(k, v); recus++; envoyes++; }   // 9.65 : la fusion est une donnée nouvelle (sinon l'autre appareil ne la reprenait pas quand ses données étaient plus récentes)
        else if (tr > tl) { v = vr; t = tr; if (JSON.stringify(vl) !== JSON.stringify(vr)) { ecritBrut(k, v); recus++; } }
        else { v = vl; t = tl; if (tl > dern && JSON.stringify(vl) !== JSON.stringify(vr)) envoyes++; }
        if (v !== undefined) { out.cles[k] = v; out.t[k] = t; } });
      // 9.65 : un projet supprimé sur un appareil l'est sur tous (liste ac_suppr, fusionnée comme les autres données) :
      // retiré même si la fusion l'a fait revenir ; projets partis ou revenus : corbeille de cet appareil mise à jour
      if (G.CORB && G.CORB.estSupprime && Array.isArray(out.cles.ac_projets)) {
        const sup = out.cles.ac_suppr || {}, P = out.cles.ac_projets, garde = P.filter((p) => !(p && typeof p === "object" && G.CORB.estSupprime(sup, p.uid)));
        if (garde.length !== P.length) { out.cles.ac_projets = garde; out.t.ac_projets = Math.max(Number(out.t.ac_projets) || 0, Date.now()); ecritBrut("ac_projets", garde); envoyes++; recus++; }
        if (G.CORB.apresSync(L.cles.ac_projets, out.cles.ac_projets)) recus++;
      }
      const tl2 = lit("ac_sync_t", {}); Object.assign(tl2, out.t); ecritBrut("ac_sync_t", tl2);
      if (!D || envoyes) await ecrireDistant(a.uid, out, D ? { ver: D.ver, n: Math.max(1, Math.ceil(JSON.stringify(D.donnees).length / MORCEAU)) } : null);
      const fin = Date.now(); ecritBrut("ac_sync_last", fin); ecritBrut("ac_sync_etat", { ok: true, date: fin, recus, envoyes });
      return { recus, envoyes, premier: !D };
    })();
    try { const r = await enCours; if (r && r.recus && opt.onRecu) opt.onRecu(r); return r; }
    catch (e) { ecritBrut("ac_sync_etat", { ok: false, date: Date.now(), err: e.message }); throw e; }
    finally { enCours = null; }
  }
  // ---------- suppression du compte (exigée par Google Play et l'App Store) ----------
  // 9.65 : données du compte abîmées (un morceau manque pour de bon) : on les remplace par celles de cet appareil (nouvelle
  // version complète), puis on efface tous les anciens morceaux. Les autres appareils gardent leurs données et renvoient
  // leurs changements plus récents à leur prochaine synchronisation.
  async function reparer() {
    if (bloque) throw new Error("Suppression du compte en cours."); if (!configure()) throw new Error("Synchro pas encore configurée.");
    if (enCours) { try { await enCours; } catch (e) { /* on répare justement */ } }
    const a = await jeton(), L = local(), anciens = await listerMorceaux(a.uid);
    await ecrireDistant(a.uid, L, null);
    const M = await req("GET", "users/" + a.uid), ver = M && M.fields && M.fields.ver ? M.fields.ver.stringValue : "";
    for (const c of anciens) if (ver && c.indexOf("/parts/" + ver + "_") < 0) { try { await req("DELETE", c); } catch (e) { /* sans gravité */ } }
    const fin = Date.now(), tl2 = lit("ac_sync_t", {}); Object.assign(tl2, L.t); ecritBrut("ac_sync_t", tl2); ecritBrut("ac_sync_last", fin);
    ecritBrut("ac_sync_etat", { ok: true, date: fin, recus: 0, envoyes: Object.keys(L.cles).length, repare: true });
    return { envoyes: Object.keys(L.cles).length };
  }
  // jeton renouvelé de force : c'est refusé (400) quand le compte n'existe plus
  async function compteExiste() {
    const a = auth(); if (!a) return false;
    const r = await fetch(URLS().jeton, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(a.refresh) });
    if (r.status === 400) return false;
    if (!r.ok) throw new Error("Impossible de vérifier le compte (erreur " + r.status + ") : réessaie.");
    garde(Object.assign({}, await r.json().catch(() => ({})), { email: a.email }), a.email); return true;
  }
  async function listerMorceaux(uid) {   // tous les morceaux, y compris ceux d'une synchro interrompue
    const noms = []; let page = "";
    do {
      const j = await req("GET", "users/" + uid + "/parts?pageSize=300" + (page ? "&pageToken=" + encodeURIComponent(page) : ""));
      ((j && j.documents) || []).forEach((d) => noms.push(d.name.split("/documents/")[1])); page = (j && j.nextPageToken) || "";
    } while (page);
    return noms;
  }
  // 1) mot de passe vérifié (Firebase exige une connexion récente pour supprimer un compte), 2) fiche « supprime » à la place
  // des données : les autres appareils encore connectés s'arrêtent au lieu de tout renvoyer, 3) partages publiés,
  // 4) morceaux des données synchronisées, 5) le compte. Les données de cet appareil ne sont pas touchées ici.
  async function supprimerCompte(mdp, prog) {
    const a0 = auth(); if (!a0) throw new Error("Pas connecté."); if (!configure()) throw new Error("Synchro pas encore configurée.");
    const etape = (t) => { if (prog) prog(t); };
    bloque = true; clearTimeout(timer);
    try {
      if (enCours) { try { await enCours; } catch (e) { /* sans importance */ } }
      etape("Vérification du mot de passe…");
      const a = await connecter(a0.email, mdp);
      let partages = 0, morceaux = [];
      try {
        etape("Arrêt de la synchronisation…");
        await req("PATCH", "users/" + a.uid, { fields: { supprime: { booleanValue: true }, date: I(Date.now()) } });
        etape("Suppression de tes partages…");
        partages = G.PARTAGE && G.PARTAGE.supprimerMesPartages ? await G.PARTAGE.supprimerMesPartages() : 0;
        etape("Suppression des données synchronisées…");
        morceaux = await listerMorceaux(a.uid);
        for (const chemin of morceaux) await req("DELETE", chemin);
        etape("Suppression du compte…");
        const j = await jeton();
        await post(URLS().auth + "delete?key=" + encodeURIComponent(cfg().apiKey), { idToken: j.idToken });
      } catch (e) {   // le compte existe encore : on peut recommencer (la synchro normale reprend d'elle-même)
        throw new Error("La suppression n'a pas pu aller jusqu'au bout : vérifie la connexion Internet et réessaie. Ton compte existe toujours. (détail : " + String(e.message || e).slice(0, 120) + ")");
      }
      deconnecter(); try { G.__syncPause = true; LS.removeItem("ac_sync_etat"); LS.removeItem("ac_sync_t"); } finally { G.__syncPause = false; }
      return { partages, morceaux: morceaux.length };
    } finally { bloque = false; }
  }

  // synchro automatique : au démarrage et quand l'appli passe en arrière-plan
  function auto(onRecu) {
    const ok = () => auth() && configure();
    const go = () => { if (ok()) synchroniser({ auto: true, onRecu }).catch(() => {}); };
    if (ok()) setTimeout(go, 1500);                                     // à l'ouverture
    if (!G.document) return;
    let dernier = 0;
    G.document.addEventListener("visibilitychange", () => {
      if (G.document.visibilityState === "hidden") { if (ok()) synchroniser({ auto: true }).catch(() => {}); }   // on quitte l'appli : on envoie
      else if (Date.now() - dernier > 20000) { dernier = Date.now(); go(); }                                  // on revient : on récupère
    });
    G.addEventListener && G.addEventListener("focus", () => { if (Date.now() - dernier > 20000) { dernier = Date.now(); go(); } });
    setInterval(() => { if (G.document.visibilityState !== "hidden") go(); }, 5 * 60000);   // toutes les 5 min quand l'appli est affichée
  }

  G.SYNC = { jeton, docUrl: () => URLS().doc, net, configure, cfg, setCfg: (c) => ecritBrut("ac_sync_cfg", c), auth, creerCompte, connecter, mdpOublie, deconnecter, supprimerCompte, synchroniser, reparer, auto, envoyerVerification, verifierAdresse, adresseVerifiee, etat: () => lit("ac_sync_etat", null), PRIVEES };
})(window);
