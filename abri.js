/* Tes données à l'abri (9.61). Sans compte, projets, photos, stock et notes ne sont que sur l'appareil : une
   désinstallation, un changement de téléphone ou une mémoire pleine les font perdre, et sur iPhone Safari efface les
   données d'un site non visité pendant 7 jours (sauf appli ajoutée à l'écran d'accueil).
   - place prise par catégorie (le stockage de l'appli tient environ 5 millions de caractères) ;
   - état de la sauvegarde : compte de synchronisation (dernière synchro) et dernier fichier de sauvegarde ;
   - rappel discret sur l'accueil (pas les 7 premiers jours, ni avec un compte ou un fichier de moins de 30 jours ;
     « Plus tard » = 30 jours, « Ne plus me le dire ») ; alerte mémoire presque pleine (80 % et plus) ;
   - version en ligne : demande au navigateur de garder les données (stockage persistant).
   Clés gardées sur l'appareil (ni synchronisées ni sauvegardées) : ac_sauv_t, ac_abri, ac_premiere, ac_persist_t. */
(function (G) {
  "use strict";
  const CAPACITE = 5000000;   // caractères : limite habituelle du stockage local (Chrome, Firefox, Safari)
  const JOUR = 864e5;
  const CATEGORIES = [
    ["Projets", (k) => k === "ac_projets"],
    ["Courbes des appareils", (k) => k === "ac_app_hist"],
    ["Journal des portes", (k) => k === "ac_portes"],
    ["Corbeille (projets supprimés)", (k) => k === "ac_corbeille"],
    ["Stock (bois, composants, produits, outillage)", (k) => /^ac_(stock|stock_comp|stock_fin|outillage|comp_perso)$/.test(k)],
    ["Notes, réglages et montages", (k) => /^ac_(notes|reglages|kits|cablage|atelier_coches|install|noeuds|planning|distil|distil_carnet|distil_ferm|sechage|ble_carnet|appareils|minuteurs|rythme)$/.test(k)],
  ];
  const lit = (LS, k) => { try { return LS.getItem(k); } catch (e) { return null; } };
  // place prise (en caractères, clé + valeur) par catégorie ; photos des projets comptées à part
  function usage(LS) {
    LS = LS || G.localStorage;
    const parts = CATEGORIES.map(([nom]) => ({ nom, n: 0 })), autres = { nom: "Autres", n: 0 };
    let total = 0, photos = 0, nPhotos = 0;
    for (let i = 0; i < LS.length; i++) {
      const k = LS.key(i), v = lit(LS, k) || "", n = k.length + v.length; total += n;
      if (!/^ac_/.test(k)) { autres.n += n; continue; }
      const j = CATEGORIES.findIndex(([, f]) => f(k)); (j >= 0 ? parts[j] : autres).n += n;
      if (k === "ac_projets") { try { (JSON.parse(v) || []).forEach((p) => (p.photos || []).forEach((u) => { photos += String(u).length; nPhotos++; })); } catch (e) { /* projets illisibles : comptés en bloc */ } }
    }
    parts.push(autres);
    return { total, cap: CAPACITE, ratio: total / CAPACITE, parts: parts.filter((p) => p.n > 0).sort((a, b) => b.n - a.n), photos, nPhotos };
  }
  const mo = (n) => n >= 1e6 ? (n / 1e6).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " Mo" : Math.max(1, Math.round(n / 1e3)) + " ko";
  const date = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  function iosSafari(nav, mm) {
    nav = nav || G.navigator; const ua = String(nav.userAgent || ""), ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1);
    const installe = nav.standalone === true || !!(mm && mm("(display-mode: standalone)").matches);
    return ios && !installe;
  }
  // état : ctx = { store, LS, sync, natif, maintenant }
  function etat(ctx) {
    const st = ctx.store, maint = ctx.maintenant || Date.now(), projets = st.get("ac_projets", []) || [], a = ctx.sync && ctx.sync.auth && ctx.sync.auth();
    const u = usage(ctx.LS);
    return { u, projets: projets.length, photos: u.nPhotos, compte: !!a, synchro: Number(st.get("ac_sync_last", 0)) || 0, fichier: Number(st.get("ac_sauv_t", 0)) || 0,
      premiere: Number(st.get("ac_premiere", 0)) || maint, ios: !ctx.natif && iosSafari(ctx.nav, ctx.mm), natif: !!ctx.natif, maint };
  }
  // rappel à montrer sur l'accueil : null, { type: "plein" } ou { type: "sauvegarde" }
  function rappel(ctx) {
    const e = etat(ctx), r = ctx.store.get("ac_abri", {}) || {}, maint = e.maint;
    if (e.u.ratio >= 0.8 && !(r.pleinTard && maint < r.pleinTard)) return { type: "plein", e };
    if (r.jamais || (r.plusTard && maint < r.plusTard) || e.compte) return null;
    if (e.projets < 2 && !e.photos) return null;
    if (e.fichier && maint - e.fichier < 30 * JOUR) return null;
    if (maint - e.premiere < 7 * JOUR && !e.ios && e.projets < 5) return null;   // pas de rappel les premiers jours (sauf iPhone ou déjà beaucoup de projets)
    return { type: "sauvegarde", e };
  }
  function rappelHTML(ctx, esc, x) {
    x = x === undefined ? rappel(ctx) : x; if (!x) return "";
    const e = x.e, n = e.projets;
    if (x.type === "plein") return `<div class="note noprint" id="abriNote" role="status" style="border-color:#b45309;background:#fff7ed"><b>⚠ Mémoire de l'appli presque pleine</b> (${Math.round(e.u.ratio * 100)} %) : bientôt, plus rien ne pourra s'enregistrer. ${esc(e.u.parts[0] ? "Le plus gros : " + e.u.parts[0].nom.toLowerCase() + " (" + mo(e.u.parts[0].n) + ")." : "")} <a href="#" data-abri="voir">Voir et libérer de la place</a> · <a href="#" data-abri="pleinTard">plus tard</a></div>`;
    const ou = e.natif ? "ce téléphone" : "cet appareil";
    return `<div class="note noprint" id="abriNote" role="status"><b>🛟 Tes ${n} projet${n > 1 ? "s" : ""}${e.photos ? " et leurs " + e.photos + " photo" + (e.photos > 1 ? "s" : "") : ""} ne sont que sur ${ou}.</b> ${e.ios ? "Sur iPhone, Safari efface les données d'un site non visité pendant 7 jours : sauvegarde-les, puis ajoute l'appli à l'écran d'accueil (<a href=\"#\" data-appli-inst>comment faire</a>) ou crée un compte. " : "Une désinstallation, un changement de téléphone ou une panne et tout serait perdu. "}<a href="#" data-abri="fichier">Sauvegarder dans un fichier</a> · <a href="#" data-abri="compte">Créer un compte gratuit</a> (synchronisation) · <a href="#" data-abri="tard">plus tard</a> · <a href="#" data-abri="jamais">ne plus me le dire</a></div>`;
  }
  // panneau « Mes données sur cet appareil » (Réglages, Sauvegarder / transférer)
  function panneauHTML(ctx, esc) {
    const e = etat(ctx), u = e.u, pc = Math.min(100, Math.round(u.ratio * 100)), coul = u.ratio >= 0.8 ? "#b45309" : u.ratio >= 0.6 ? "#a16207" : "#2f5d2f";
    const conseils = [];
    if (u.ratio >= 0.6) {
      if (u.photos > 300000) conseils.push(`Photos des projets : ${mo(u.photos)} (${u.nPhotos}) : supprime celles en trop dans Mes projets › un projet › Suivi.`);
      const c = u.parts.find((p) => p.nom === "Courbes des appareils"); if (c && c.n > 200000) conseils.push(`Courbes des appareils : ${mo(c.n)} : Mes appareils connectés › 📈 Courbes › « Effacer l'historique ».`);
      const cb = u.parts.find((p) => p.nom === "Corbeille (projets supprimés)"); if (cb && cb.n > 0) conseils.unshift(`Corbeille : ${mo(cb.n)} : les projets supprimés y restent 30 jours. Mes projets › 🗑 Corbeille › « Vider la corbeille » libère cette place tout de suite.`);
      const j = u.parts.find((p) => p.nom === "Journal des portes"); if (j && j.n > 200000) conseils.push(`Journal des portes : ${mo(j.n)} : exporte-le (CSV) puis vide-le dans 📶 Appareil Bluetooth.`);
      conseils.push("Avant de supprimer quoi que ce soit : « Sauvegarder tout dans un fichier ».");
    }
    return `<div class="panel" id="abriP"><h3 style="margin-top:0">Mes données sur cet appareil</h3>
      <p style="margin:4px 0">Place prise : <b>${mo(u.total)}</b> sur environ ${mo(u.cap)} (${pc} %).</p>
      <div role="progressbar" aria-label="Place prise par les données de l'appli" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}" style="height:10px;background:#eadfcd;border-radius:5px;overflow:hidden;margin:4px 0 8px"><i style="display:block;height:100%;width:${pc}%;background:${coul}"></i></div>
      <ul style="margin:4px 0;padding-left:20px;font-size:14px">${(() => { const P = u.parts.slice(0, 6), cb = u.parts.find((p) => p.nom === "Corbeille (projets supprimés)"); if (cb && !P.includes(cb)) P.push(cb); return P; })().map((p) => `<li>${esc(p.nom)} : ${mo(p.n)}${p.nom === "Projets" && u.nPhotos ? ` (dont ${u.nPhotos} photo${u.nPhotos > 1 ? "s" : ""} : ${mo(u.photos)})` : ""}${p.nom === "Corbeille (projets supprimés)" ? " — Mes projets › 🗑 Corbeille › « Vider la corbeille » la libère" : ""}</li>`).join("")}</ul>
      <p style="margin:8px 0 2px"><b>Sauvegarde</b></p>
      <ul style="margin:2px 0;padding-left:20px;font-size:14px">
        <li>${e.compte ? `Compte de synchronisation : ${e.synchro ? "dernière synchronisation le " + esc(date(e.synchro)) : "connecté"}.` : "Pas de compte : rien n'est copié ailleurs automatiquement."}</li>
        <li>${e.fichier ? `Dernier fichier de sauvegarde préparé le ${esc(date(e.fichier))}.` : "Aucun fichier de sauvegarde préparé sur cet appareil."}</li>
        ${e.ios ? `<li><b>iPhone :</b> Safari efface les données d'un site non visité pendant 7 jours. Ajoute l'appli à l'écran d'accueil (<a href="#" data-appli-inst>comment faire, sans perdre tes projets</a>) ou crée un compte.</li>` : ""}
        ${!e.natif ? `<li id="abriPers">Protection contre l'effacement par le navigateur : <span data-abri-pers>…</span></li>` : ""}
      </ul>
      ${conseils.length ? `<p style="margin:8px 0 2px"><b>Libérer de la place</b></p><ul style="margin:2px 0;padding-left:20px;font-size:14px">${conseils.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
      <div class="btns"><button class="btn sec" data-abri="fichier">Sauvegarder tout dans un fichier</button>${e.compte ? "" : `<button class="btn sec" data-abri="compte">Créer un compte gratuit</button>`}</div><p class="muted" data-abri-msg style="margin:4px 0 0"></p></div>`;
  }
  // stockage persistant (version en ligne) : demandé une fois par mois au plus, seulement s'il y a des projets
  async function protege(ctx, auto) {
    const S = G.navigator && G.navigator.storage; if (ctx.natif || !S || !S.persisted) return null;
    try {
      if (await S.persisted()) return true;
      if (!S.persist) return false;
      if (auto) { const t = Number(ctx.store.get("ac_persist_t", 0)) || 0, n = (ctx.store.get("ac_projets", []) || []).length; if (!n || Date.now() - t < 30 * JOUR) return false; ctx.store.set("ac_persist_t", Date.now()); }
      return await S.persist();
    } catch (e) { return null; }
  }
  // actions des liens et boutons (rappel ou panneau) : ctx.exporter(msg), ctx.compte(), ctx.voir(), ctx.rerender()
  function bind(el, ctx) {
    if (!el) return;
    el.querySelectorAll("[data-abri]").forEach((a) => a.onclick = async (ev) => {
      ev.preventDefault(); const quoi = a.getAttribute("data-abri"), r = ctx.store.get("ac_abri", {}) || {}, msg = el.querySelector("[data-abri-msg]") || null;
      if (quoi === "fichier") { const ok = await ctx.exporter(msg); if (ok !== false && el.id === "abriNote") el.remove(); }
      else if (quoi === "compte") ctx.compte();
      else if (quoi === "voir") ctx.voir();
      else if (quoi === "tard") { r.plusTard = Date.now() + 30 * JOUR; ctx.store.set("ac_abri", r); el.remove(); }
      else if (quoi === "jamais") { r.jamais = true; ctx.store.set("ac_abri", r); el.remove(); }
      else if (quoi === "pleinTard") { r.pleinTard = Date.now() + 7 * JOUR; ctx.store.set("ac_abri", r); el.remove(); }
    });
    const pers = el.querySelector("[data-abri-pers]");
    if (pers) protege(ctx, false).then((ok) => { pers.textContent = ok === true ? "accordée ✔ (le navigateur garde les données de l'appli)" : ok === false ? "non accordée (installe l'appli depuis le navigateur, ou crée un compte)" : "non disponible dans ce navigateur"; });
  }
  G.ABRI = { usage, etat, rappel, rappelHTML, panneauHTML, bind, protege, iosSafari, CAPACITE, CATEGORIES: CATEGORIES.map((c) => c[0]) };
})(window);
