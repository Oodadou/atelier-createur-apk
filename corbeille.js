/* Atelier Créateur — corbeille et « Annuler » (9.64).
   - Un projet supprimé dans Mes projets va dans la corbeille de l'appareil (ac_corbeille) : gardé 30 jours avec ses
     photos, ses notes et son historique, puis effacé tout seul. On peut le remettre à sa place ou le supprimer pour de bon.
   - Les suppressions d'un seul geste (projet, photo, ligne du journal, couche de finition, ligne du stock, séance du
     planning) affichent « Annuler » pendant 10 secondes (le temps s'arrête tant que le doigt ou la souris est dessus).
     L'annulation remet les données d'avant, sauf si elles ont changé entre-temps (rien n'est écrasé).
   La corbeille reste sur l'appareil : jamais synchronisée, ni sauvegardée, ni envoyée.
   9.65 : seule la liste des projets supprimés (numéro et dates, ac_suppr) est synchronisée : un projet supprimé sur un
   appareil l'est sur tous (sans revenir) et arrive dans la corbeille de chacun ; remis sur l'un, il revient sur tous. */
(function (G) {
  "use strict";
  const CLE = "ac_corbeille", JOURS = 30, JOUR = 864e5, MAX = 50, DUREE = 10000;
  const LS = () => G.localStorage;
  const brut = (k) => { try { return LS().getItem(k); } catch (e) { return null; } };
  const remet = (k, v) => { try { if (v == null) LS().removeItem(k); else LS().setItem(k, v); return true; } catch (e) { return false; } };
  const lit = () => { try { const v = JSON.parse(brut(CLE) || "[]"); return Array.isArray(v) ? v.filter((x) => x && x.p && typeof x.p === "object" && !Array.isArray(x.p)) : []; } catch (e) { return []; } };
  const ecrit = (L) => { try { if (L.length) LS().setItem(CLE, JSON.stringify(L)); else LS().removeItem(CLE); return true; } catch (e) { return false; } };

  // projets mis à la corbeille il y a plus de 30 jours : effacés pour de bon (renvoie leur nombre)
  function purge(maint) {
    maint = maint || Date.now(); const L = lit(), K = L.filter((x) => maint - (Number(x.t) || 0) < JOURS * JOUR);
    if (K.length !== L.length) ecrit(K); return L.length - K.length;
  }
  const liste = (maint) => { purge(maint); return lit(); };
  // met un projet à la corbeille (i = sa place dans la liste) ; false si la mémoire de l'appareil est pleine
  function mettre(p, i, maint, autre) {
    const L = lit(); L.unshift(Object.assign({ t: maint || Date.now(), i: Number(i) || 0, p }, autre ? { autre: true } : {}));
    while (L.length > MAX) L.pop();   // 50 projets au plus : les plus anciens partent
    return ecrit(L);
  }
  // sort de la corbeille l'entrée n (elle est renvoyée telle quelle, avec t, i et p)
  function sortir(n) { const L = lit(), x = L.splice(n, 1)[0]; if (!x) return null; if (!ecrit(L)) return null; return x; }
  // remet le projet dans la liste, à sa place d'avant ; nouveau uid s'il y est déjà (reçu par la synchronisation…)
  function replace(list, x) {
    const p = x.p; if (list.some((q) => q && q.uid === p.uid)) { let u = Date.now(); while (list.some((q) => q && q.uid === u)) u++; p.uid = u; p.nom = String(p.nom || p.titre || "Projet").replace(/ \(autre version\)$/, "") + " (autre version)"; }
    list.splice(Math.max(0, Math.min(Number(x.i) || 0, list.length)), 0, p); return p;
  }
  const supprimer = (n) => { const L = lit(); L.splice(n, 1); return ecrit(L); };
  const vider = () => remet(CLE, null);
  const taille = () => { const v = brut(CLE); return v ? CLE.length + v.length : 0; };
  const joursRestants = (x, maint) => Math.max(0, Math.ceil((JOURS * JOUR - ((maint || Date.now()) - (Number(x.t) || 0))) / JOUR));

  // ---------- 9.65 : suppressions synchronisées ----------
  // ac_suppr = { uid: { s: supprimé le, r: remis le } } : synchronisé avec le compte (numéros et dates seulement, rien du
  // contenu des projets) pour qu'un projet supprimé sur un appareil le soit sur tous, sans revenir à la synchronisation
  // suivante, même si un autre appareil a changé la liste en même temps. Gardé 90 jours, 1 000 projets au plus.
  const SUP = "ac_suppr", GARDE_SUP = 90 * JOUR, MAX_SUP = 1000;
  function supValide(o) {
    const r = {}; if (!o || typeof o !== "object" || Array.isArray(o)) return r;
    Object.keys(o).forEach((u) => { const e = o[u]; if (!e || typeof e !== "object") return; const s = Number(e.s) || 0, x = Number(e.r) || 0; if (s > 0 || x > 0) r[u] = Object.assign({}, s > 0 ? { s } : {}, x > 0 ? { r: x } : {}); });
    return r;
  }
  function supNettoie(o, maint) {
    maint = maint || Date.now(); const r = {};
    Object.keys(o).map((u) => [u, Math.max(o[u].s || 0, o[u].r || 0)]).filter(([, t]) => maint - t < GARDE_SUP).sort((a, b) => b[1] - a[1]).slice(0, MAX_SUP).forEach(([u]) => { r[u] = o[u]; });
    return r;
  }
  const supLit = () => { try { return supValide(JSON.parse(brut(SUP) || "{}")); } catch (e) { return {}; } };
  const supEcrit = (o) => { const n = supNettoie(o); try { if (Object.keys(n).length) LS().setItem(SUP, JSON.stringify(n)); else LS().removeItem(SUP); return true; } catch (e) { return false; } };
  const estSupprime = (o, uid) => { const e = o && o[uid]; return !!(e && (Number(e.s) || 0) > (Number(e.r) || 0)); };
  // quoi = "s" (supprimé) ou "r" (remis), pour un ou plusieurs projets ; toujours après l'autre date connue (horloges des
  // appareils un peu décalées : un projet remis doit rester remis)
  function marque(uids, quoi, maint) {
    const o = supLit(), autre = quoi === "s" ? "r" : "s"; let n = 0;
    [].concat(uids).forEach((u) => { if (u == null) return; const k = String(u), e = Object.assign({}, o[k] || {}); e[quoi] = Math.max(maint || Date.now(), (Number(e[autre]) || 0) + 1); o[k] = e; n++; });
    return n ? supEcrit(o) : true;
  }
  // fusion de deux listes (synchronisation) : pour chaque projet, la date de suppression et la date de remise les plus récentes
  function fusionSup(a, b) {
    const o = {};
    [supValide(a), supValide(b)].forEach((x) => Object.keys(x).forEach((u) => { const c = o[u] || {}, e = x[u], s = Math.max(c.s || 0, e.s || 0), r = Math.max(c.r || 0, e.r || 0); o[u] = Object.assign({}, s ? { s } : {}, r ? { r } : {}); }));
    return supNettoie(o);
  }
  // après une synchronisation : projets partis de la liste (supprimés sur un autre appareil) → corbeille de cet appareil,
  // marqués « autre appareil » ; projets revenus dans la liste (remis sur un autre appareil) → retirés de la corbeille
  // s'ils sont identiques (une version changée ici reste dans la corbeille, signalée « une autre version est dans Mes projets »)
  function apresSync(avant, apres, maint) {
    const liste0 = (Array.isArray(apres) ? apres : []).filter((p) => p && typeof p === "object"), ici = new Set(liste0.map((p) => p.uid)), txt = new Map(liste0.map((p) => [p.uid, JSON.stringify(p)])); let L = lit();
    // copie identique au projet revenu : plus utile ; copie différente (changée sur cet appareil) : gardée, rien ne se perd
    const n0 = L.length; L = L.filter((x) => !(txt.has(x.p.uid) && txt.get(x.p.uid) === JSON.stringify(x.p))); let change = L.length !== n0;
    const dejaLa = new Set(L.map((x) => x.p.uid));
    (Array.isArray(avant) ? avant : []).forEach((p, i) => { if (p && typeof p === "object" && p.uid != null && !ici.has(p.uid) && !dejaLa.has(p.uid)) { L.unshift({ t: maint || Date.now(), i, p, autre: true }); change = true; } });
    while (L.length > MAX) L.pop();
    return change ? ecrit(L) : false;
  }

  // ---------- « Annuler » ----------
  let courant = null;   // un seul « Annuler » à la fois : le dernier geste
  function boite() {
    let d = G.document.getElementById("annulG"); if (d) return d;
    d = G.document.createElement("div"); d.id = "annulG"; d.className = "noprint"; d.setAttribute("role", "status"); d.setAttribute("aria-live", "polite");
    d.style.cssText = "position:fixed;left:50%;bottom:84px;transform:translateX(-50%);background:#2b2b2b;color:#fff;padding:9px 10px 9px 18px;border-radius:22px;font-size:16px;z-index:20002;box-shadow:0 4px 14px rgba(0,0,0,.35);width:max-content;max-width:92vw;box-sizing:border-box;display:none;align-items:center;gap:12px;pointer-events:none";   // seul le bouton capte le doigt
    d.innerHTML = `<span data-annul-txt></span><button type="button" data-annul-btn style="background:transparent;border:2px solid #ffd27a;color:#ffd27a;font:inherit;font-weight:700;border-radius:16px;padding:5px 14px;cursor:pointer;flex:none;pointer-events:auto">Annuler</button>`;
    G.document.body.appendChild(d);
    const pause = () => { if (courant) clearTimeout(courant.minuteur); }, reprend = () => { if (courant) arme(courant); }, bt = d.querySelector("[data-annul-btn]");
    bt.addEventListener("mouseenter", pause); bt.addEventListener("focus", pause); bt.addEventListener("touchstart", pause, { passive: true });
    bt.addEventListener("mouseleave", reprend); bt.addEventListener("blur", reprend); bt.addEventListener("touchend", reprend);
    bt.onclick = () => annuler();
    return d;
  }
  // pendant le message, la page peut défiler plus bas : les derniers boutons ne restent pas cachés dessous
  const cache = () => { const d = G.document.getElementById("annulG"); if (d) d.style.display = "none"; G.document.body.style.paddingBottom = ""; };
  function arme(c) { clearTimeout(c.minuteur); c.minuteur = setTimeout(() => { if (courant === c) { courant = null; cache(); } }, c.duree); }
  // o = { cles: [clés touchées], texte, faire() (false = rien fait), annule() (après la remise), trop() (message si trop tard), duree }
  function annulable(o) {
    const cles = o.cles || [], avant = cles.map((k) => [k, brut(k)]);
    if (o.faire && o.faire() === false) return false;
    const apres = cles.map((k) => [k, brut(k)]);
    if (courant) clearTimeout(courant.minuteur);
    courant = { avant, apres, annule: o.annule, trop: o.trop, duree: o.duree || DUREE };
    const d = boite(); d.querySelector("[data-annul-txt]").textContent = o.texte || "Supprimé.";
    const t = G.document.getElementById("toastG"); if (t) t.style.display = "none";   // un seul message en bas de l'écran
    d.style.display = "flex"; G.document.body.style.paddingBottom = "calc(150px + env(safe-area-inset-bottom))"; arme(courant);
    return true;
  }
  // remet les données d'avant le dernier geste ; refusé si l'une des clés a changé depuis
  function annuler() {
    const c = courant; if (!c) return false; courant = null; clearTimeout(c.minuteur); cache();
    if (c.apres.some(([k, v]) => brut(k) !== v)) { if (c.trop) c.trop("Trop tard pour annuler : ces données ont changé depuis."); return false; }
    c.avant.forEach(([k, v]) => remet(k, v));
    if (c.annule) c.annule();
    return true;
  }
  const oublier = () => { if (courant) clearTimeout(courant.minuteur); courant = null; cache(); };
  G.CORB = { CLE, JOURS, MAX, liste, purge, mettre, sortir, replace, supprimer, vider, taille, joursRestants, annulable, annuler, oublier, enCours: () => !!courant,
    SUP, supprimes: supLit, estSupprime, marque, fusionSup, nettoieSup: (o, m) => supNettoie(supValide(o), m), apresSync };
})(window);
