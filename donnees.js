/* Données de l'utilisateur : sauvegarde complète, restauration avec fusion, résumé avant import.
   Tout est dans le stockage local de l'appareil (navigateur ou appli) ; aucune donnée ne part sur Internet. */
(function (G) {
  "use strict";
  const LS = G.localStorage;
  // jamais exportées : clé API personnelle, Wi-Fi des box (wifi.js), indicateurs d'interface
  const EXCLUES = new Set(["ac_wifi", "ac_wifi_local", "ac_key", "ac_key_openai", "ac_key_gemini", "ac_key_mistral", "ac_ia_conso", "ac_apropos_vu", "ac_sync_auth", "ac_sync_t", "ac_sync_last", "ac_sync_etat", "ac_sync_cfg", "ac_sync_invite", "ac_maj", "ac_partage_nouv", "ac_yt", "ac_app_hist", "ac_ia_signal", "ac_sauv_t", "ac_abri", "ac_premiere", "ac_persist_t", "ac_bug_journal", "ac_bug_envoi", "ac_appli_inst", "ac_corbeille", "ac_suppr", "ac_contact_envoi"]);
  // comment fusionner chaque donnée quand on restaure
  const FUSION = {
    ac_projets: "uid", ac_planning: "titre", ac_suppr: "suppr",
    ac_minuteurs: "liste", ac_distil_carnet: "liste", ac_ble_carnet: "liste", ac_sechage: "uid", ac_distil_ferm: "liste", ac_parcours: "liste", ac_fav: "liste", ac_hist: "liste",
    ac_wifi: "objet", ac_noeuds: "objet", ac_notes: "objet", ac_atelier_coches: "objet", ac_reglages: "objet", ac_stock_fin: "objet", ac_outillage: "objet", ac_kits: "objet", ac_kit_moulin: "objet", ac_portes: "objet",
    ac_stock: "remplace", ac_stock_comp: "objet", ac_comp_perso: "objet",
  };
  const NOMS = { ac_noeuds: "nœuds que je sais faire", ac_ble_carnet: "relevés Bluetooth", ac_portes: "journaux des portes (bases Bluetooth)", ac_sechage: "pièces de bois en séchage", ac_projets: "projets", ac_stock: "articles de stock", ac_notes: "notes", ac_minuteurs: "minuteries", ac_distil_carnet: "entrées du carnet de distillation", ac_planning: "plannings", ac_fav: "favoris", ac_outillage: "outils cochés", ac_kits: "réglages de montages électroniques", ac_atelier_coches: "outils de l'atelier", ac_stock_comp: "composants électroniques en stock", ac_comp_perso: "références de composants modifiées" };
  const lit = (k) => { try { const v = LS.getItem(k); return v == null ? undefined : JSON.parse(v); } catch (e) { return undefined; } };
  const ecrit = (k, v) => { try { LS.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const taille = (v) => Array.isArray(v) ? v.length : v && typeof v === "object" ? Object.keys(v).length : v == null || v === "" ? 0 : 1;

  // photos des projets : retirées pour un transfert par QR code (trop lourdes), gardées dans le fichier
  function collecter(opt) {
    opt = opt || {}; const cles = {}; let photos = 0;
    for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (!/^ac_/.test(k) || EXCLUES.has(k)) continue; const v = lit(k); if (v !== undefined) cles[k] = v; }
    if (opt.sansPhotos) delete cles.ac_portes;   // QR code : le journal des portes est trop long (la base le garde, il se retélécharge)
    if (opt.sansPhotos && Array.isArray(cles.ac_projets)) cles.ac_projets = cles.ac_projets.map((p) => { if (!p || typeof p !== "object") return p; const q = Object.assign({}, p); if ((q.photos || []).length) { photos += q.photos.length; q.photos = []; } if (typeof q.thumbOrig === "string" && q.thumbOrig.length > 400) { delete q.thumbOrig; } return q; });
    return { format: "atelier-createur-sauvegarde", version: 3, date: new Date().toISOString(), appareil: G.Capacitor && G.Capacitor.isNativePlatform && G.Capacitor.isNativePlatform() ? "appli Android" : "navigateur", photosRetirees: photos, cles };
  }

  // ancien format (version 2) → clés
  function normalise(o) {
    if (Array.isArray(o)) return { cles: { ac_projets: o } };
    if (!o || o.format !== "atelier-createur-sauvegarde") return null;
    if (o.cles) return o;
    const m = { projets: "ac_projets", stock: "ac_stock", atelier: "ac_atelier", coches: "ac_atelier_coches", zone: "ac_zone", kit: "ac_kit_moulin", minuteurs: "ac_minuteurs", notes: "ac_notes", reglages: "ac_reglages", distil: "ac_distil", carnet: "ac_distil_carnet", ferm: "ac_distil_ferm", stockFin: "ac_stock_fin", outillage: "ac_outillage" };
    const cles = {}; Object.keys(m).forEach((k) => { if (o[k] != null) cles[m[k]] = o[k]; });
    return Object.assign({}, o, { cles });
  }
  const cle = (x) => JSON.stringify(x);
  function fusionne(k, actuel, nouveau) {
    const f = FUSION[k] || "remplace";
    if (f === "remplace" || actuel === undefined) return nouveau;
    if (f === "suppr") return G.CORB && G.CORB.fusionSup ? G.CORB.fusionSup(actuel, nouveau) : Object.assign({}, actuel, nouveau);   // 9.65 : suppressions synchronisées
    if ((f === "uid" || f === "titre") && Array.isArray(actuel) && Array.isArray(nouveau)) { const id = (x) => x && x[f] != null ? f + ":" + x[f] : cle(x); const M = new Map(actuel.map((x) => [id(x), x])); nouveau.forEach((x) => { const a = M.get(id(x)); if (f === "uid" && a && (a.photos || []).length && !(x.photos || []).length) x = Object.assign({}, x, { photos: a.photos }); M.set(id(x), x); }); return [...M.values()]; }
    if (f === "liste" && Array.isArray(actuel) && Array.isArray(nouveau)) { const vu = new Set(actuel.map(cle)); return actuel.concat(nouveau.filter((x) => !vu.has(cle(x)))); }
    if (f === "objet" && actuel && typeof actuel === "object" && nouveau && typeof nouveau === "object" && !Array.isArray(nouveau)) return Object.assign({}, actuel, nouveau);
    return nouveau;
  }
  // ce que l'import va changer (pour demander confirmation)
  function resume(o0) {
    const o = normalise(o0); if (!o) return null; const L = [];
    Object.keys(o.cles).forEach((k) => { const n = o.cles[k], a = lit(k), nom = NOMS[k]; if (!nom || !taille(n)) return;
      if (k === "ac_projets") { const have = new Set((a || []).map((p) => p && p.uid)); const nv = n.filter((p) => !have.has(p && p.uid)).length; L.push(`${n.length} projet(s) : ${nv} nouveau(x), ${n.length - nv} mis à jour`); }
      else if (FUSION[k] === "remplace") L.push(`${taille(n)} ${nom} (remplacent les ${taille(a)} actuels)`);
      else L.push(`${taille(n)} ${nom} (ajoutés à l'existant)`); });
    if (o.photosRetirees) L.push(`${o.photosRetirees} photo(s) de projet non transférées (trop lourdes pour les QR codes : passer par le fichier)`);
    return { lignes: L, date: o.date, appareil: o.appareil };
  }
  function importer(o0) {
    const o = normalise(o0); if (!o) return false; let n = 0;
    Object.keys(o.cles).forEach((k) => { if (!/^ac_/.test(k) || EXCLUES.has(k)) return; if (!taille(o.cles[k]) && taille(lit(k))) return;   // une donnée vide n'efface jamais ce qui existe
      if (ecrit(k, fusionne(k, lit(k), o.cles[k]))) n++; });
    // 9.65 : projets d'une sauvegarde restaurée = voulus : remis (marque « remis ») pour qu'une suppression faite sur un
    // autre appareil ne les retire pas à la synchronisation suivante
    if (G.CORB && G.CORB.marque && Array.isArray(o.cles.ac_projets)) { G.CORB.marque(o.cles.ac_projets.filter((p) => p && typeof p === "object" && p.uid != null).map((p) => p.uid), "r"); G.CORB.apresSync([], lit("ac_projets")); }   // revenus : plus dans la corbeille
    return n;
  }
  G.DONNEES = { collecter, resume, importer, normalise, fusionne };
})(window);
