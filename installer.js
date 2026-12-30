/* Atelier Créateur — installer l'appli (9.63).
   La version en ligne s'installe comme une appli : une icône sur l'écran d'accueil (ou dans le menu Démarrer, le Dock),
   en plein écran, qui marche sans Internet.
   - Chrome et Edge (Android et ordinateur), Samsung Internet et Opera (Android) : l'invite d'installation du navigateur
     (« beforeinstallprompt ») est gardée et proposée par le bouton « Installer » ;
   - iPhone, iPad, Mac avec Safari, Firefox sur Android… : pas d'invite, un pas-à-pas avec les noms des menus (relevés le
     30/12/2026). Sur iPhone, iPad et Mac (Safari), l'appli installée a sa propre mémoire : elle démarre vide, il faut y
     ramener ses projets (fichier de sauvegarde ou compte) ;
   - rien dans l'appli Android (déjà installée) ni dans une appli déjà installée ; le fichier PC renvoie vers la version en ligne.
   L'appli note seulement sur l'appareil ce qui a été répondu (ac_appli_inst) : jamais synchronisé, sauvegardé ni envoyé. */
(function (G) {
  "use strict";
  const CLE = "ac_appli_inst", JOUR = 864e5, PLUS_TARD = 14 * JOUR;
  let differe = null, installeeIci = false; const ecouteurs = [];
  const lit = () => { try { const v = JSON.parse(G.localStorage.getItem(CLE) || "null"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } };
  const note = (o) => { try { G.localStorage.setItem(CLE, JSON.stringify(Object.assign(lit(), o))); } catch (e) { /* mémoire pleine : tant pis */ } };
  const prevenir = (quoi) => ecouteurs.slice().forEach((f) => { try { f(quoi); } catch (e) { /* écouteur en panne */ } });
  // l'invite du navigateur arrive quand il veut (souvent juste après le chargement) : gardée pour le bouton « Installer »
  G.addEventListener("beforeinstallprompt", (e) => { try { e.preventDefault(); } catch (er) { /* rien */ } differe = e; prevenir("invite"); });
  G.addEventListener("appinstalled", () => { differe = null; installeeIci = true; note({ installee: Date.now() }); prevenir("installee"); });

  function natif() { const C = G.Capacitor; try { return !!(C && C.isNativePlatform && C.isNativePlatform()); } catch (e) { return false; } }
  // ouverte par son icône (appli installée) : plein écran, ou « standalone » sur iPhone
  function standalone(mm, nav) {
    nav = nav || G.navigator || {}; mm = mm || (G.matchMedia ? (q) => G.matchMedia(q) : null);
    try { if (nav.standalone === true) return true; return !!mm && ["standalone", "fullscreen", "minimal-ui", "window-controls-overlay"].some((m) => mm("(display-mode: " + m + ")").matches); } catch (e) { return false; }
  }
  // de quoi dépend le pas-à-pas
  function plateforme(nav) {
    nav = nav || G.navigator || {}; const ua = String(nav.userAgent || ""), tactile = Number(nav.maxTouchPoints) || 0;
    const ios = /iPhone|iPod/.test(ua) ? "iphone" : /iPad/.test(ua) || (/Macintosh/.test(ua) && tactile > 1) ? "ipad" : "";
    if (ios) return /CriOS|EdgiOS/.test(ua) ? ios + "-chrome" : /FxiOS/.test(ua) ? ios + "-firefox" : ios + "-safari";
    if (/Android/.test(ua)) return /SamsungBrowser/.test(ua) ? "android-samsung" : /Firefox\//.test(ua) ? "android-firefox" : "android-chrome";
    if (/Firefox\//.test(ua)) return "ordi-firefox";
    if (/OPR\/|Opera/.test(ua)) return "ordi-opera";   // Opera sur ordinateur n'installe pas les sites (vérifié le 30/12/2026)
    if (/Edg\//.test(ua)) return "ordi-edge";
    if (/Chrome\/|Chromium\//.test(ua)) return "ordi-chrome";
    if (/Macintosh/.test(ua) && /Version\/\d+[\d.]*.*Safari/.test(ua)) return "mac-safari";
    return "autre";
  }
  // navigateurs qui ont leur propre invite : bandeau seulement quand elle est arrivée (sinon l'appli y est sans doute déjà)
  const INVITE = new Set(["android-chrome", "ordi-chrome", "ordi-edge"]);
  // l'appli installée y a sa propre mémoire (elle ne voit pas les projets du navigateur)
  const ISOLEE = (pf) => /^(iphone|ipad)-/.test(pf) || pf === "mac-safari";
  const IOS_NOTE = "Une fois sur l'écran d'accueil, l'appli garde ses données : Safari ne les efface plus au bout de 7 jours sans visite.";
  const AUTRE_NAV = "Tes projets ne passent pas tout seuls d'un navigateur à l'autre : avant de changer, « Sauvegarder tout dans un fichier » (menu ☰ › Sauvegarder / transférer) ou crée un compte gratuit ; ensuite, dans l'appli installée, « Restaurer un fichier de sauvegarde » ou connecte-toi.";
  const GUIDES = {
    "iphone-safari": { titre: "Sur iPhone, avec Safari", etapes: [
      "Touche le bouton « ••• » à droite de la barre d'adresse, en bas de l'écran, puis « Partager ». Sur un iPhone plus ancien (iOS 18 ou avant), touche directement le bouton Partager : un carré avec une flèche vers le haut, en bas de l'écran.",
      "Fais défiler la liste vers le bas et touche « Sur l'écran d'accueil » (selon la version : « Ajouter à l'écran d'accueil »).",
      "Laisse « Ouvrir comme web app » activé s'il est proposé, puis touche « Ajouter » en haut à droite.",
      "L'icône « Atelier » apparaît sur ton écran d'accueil : ouvre désormais l'appli par cette icône."], note: IOS_NOTE },
    "ipad-safari": { titre: "Sur iPad, avec Safari", etapes: [
      "Touche le bouton Partager (un carré avec une flèche vers le haut) en haut à droite, ou « ••• » à côté de la barre d'adresse puis « Partager ».",
      "Touche « Sur l'écran d'accueil » (selon la version : « Ajouter à l'écran d'accueil »).",
      "Laisse « Ouvrir comme web app » activé s'il est proposé, puis touche « Ajouter ».",
      "Ouvre désormais l'appli par son icône « Atelier »."], note: IOS_NOTE },
    "iphone-chrome": { titre: "Sur iPhone, avec Chrome ou Edge", etapes: [
      "Touche le bouton Partager dans la barre d'adresse (un carré avec une flèche vers le haut).",
      "Touche « Ajouter à l'écran d'accueil », puis « Ajouter ».",
      "Rien de tel dans le menu ? Ouvre cette page dans Safari et suis le pas-à-pas pour Safari (Chrome et Edge le permettent depuis iOS 16.4)."], note: IOS_NOTE },
    "ipad-chrome": { titre: "Sur iPad, avec Chrome ou Edge", etapes: [
      "Touche le bouton Partager dans la barre d'adresse (un carré avec une flèche vers le haut).",
      "Touche « Ajouter à l'écran d'accueil », puis « Ajouter ».",
      "Rien de tel dans le menu ? Ouvre cette page dans Safari et suis le pas-à-pas pour Safari."], note: IOS_NOTE },
    "iphone-firefox": { titre: "Sur iPhone, avec Firefox", etapes: [
      "Le plus simple : ouvre cette page dans Safari (copie l'adresse du site et colle-la dans Safari), puis suis le pas-à-pas pour Safari."], note: IOS_NOTE },
    "ipad-firefox": { titre: "Sur iPad, avec Firefox", etapes: [
      "Le plus simple : ouvre cette page dans Safari (copie l'adresse du site et colle-la dans Safari), puis suis le pas-à-pas pour Safari."], note: IOS_NOTE },
    "android-chrome": { titre: "Sur Android, avec Chrome (ou Edge, Opera, Brave)", etapes: [
      "Touche le menu ⋮ en haut à droite.",
      "Touche « Ajouter à l'écran d'accueil », puis « Installer » (selon la version, le menu dit directement « Installer l'appli »).",
      "L'icône « Atelier » apparaît sur ton écran d'accueil et dans la liste de tes applis."] },
    "android-samsung": { titre: "Sur Android, avec Samsung Internet", etapes: [
      "Touche l'icône d'installation dans la barre d'adresse si elle apparaît ; sinon le menu ≡ en bas à droite, puis « Ajouter la page à » et « Écran d'accueil ».",
      "Confirme avec « Ajouter » ou « Installer » : l'icône « Atelier » apparaît sur ton écran d'accueil."] },
    "android-firefox": { titre: "Sur Android, avec Firefox", etapes: [
      "Touche le menu ⋮ (en haut ou en bas à droite, selon la place de ta barre d'adresse).",
      "Touche « Installer » (selon la version : « Ajouter à l'écran d'accueil »), puis confirme."] },
    "ordi-chrome": { titre: "Sur ordinateur, avec Chrome", etapes: [
      "Clique sur l'icône d'installation à droite de la barre d'adresse, puis sur « Installer ».",
      "Ou : menu ⋮ en haut à droite › « Caster, enregistrer et partager » (selon la version : « Enregistrer et partager ») › « Installer Atelier Créateur… »."],
      note: "L'appli s'ouvre ensuite dans sa propre fenêtre et se retrouve dans le menu Démarrer (Windows), le Launchpad (Mac) ou le menu des applications." },
    "ordi-edge": { titre: "Sur ordinateur, avec Edge", etapes: [
      "Clique sur l'icône d'installation (« Application disponible ») dans la barre d'adresse, puis sur « Installer ».",
      "Ou : menu « … » en haut à droite › « Applications » › « Installer ce site en tant qu'application »."],
      note: "L'appli s'ouvre ensuite dans sa propre fenêtre et se retrouve dans le menu Démarrer." },
    "mac-safari": { titre: "Sur Mac, avec Safari (macOS Sonoma ou plus récent)", etapes: [
      "Dans la barre des menus, choisis « Fichier » › « Ajouter au Dock » (ou bouton Partager › « Ajouter au Dock »).",
      "Clique sur « Ajouter » : l'appli s'ajoute au Dock et au dossier Applications de ton dossier d'accueil."] },
    "ordi-firefox": { titre: "Sur ordinateur, avec Firefox", impossible: true, etapes: [
      "Firefox sur ordinateur ne sait pas encore installer un site comme une appli (seulement à l'essai).",
      "Ouvre cette page avec Chrome ou Edge pour l'installer, ou ajoute-la simplement à tes favoris."], note: AUTRE_NAV },
    "ordi-opera": { titre: "Sur ordinateur, avec Opera", impossible: true, etapes: [
      "Opera sur ordinateur ne sait pas installer un site comme une appli (Opera sur Android, lui, sait le faire).",
      "Ouvre cette page avec Edge (déjà présent sur Windows) ou Chrome, puis menu ☰ › « Installer l'appli », ou ajoute-la simplement à tes favoris dans Opera."], note: AUTRE_NAV },
    "autre": { titre: "Avec ton navigateur", impossible: true, etapes: [
      "Cherche dans le menu du navigateur « Installer », « Ajouter à l'écran d'accueil » ou « Ajouter au Dock ».",
      "Rien de tel ? Ouvre cette page avec Chrome, Edge ou Safari."], note: AUTRE_NAV },
  };
  const ORDRE = ["android-chrome", "android-samsung", "android-firefox", "iphone-safari", "ipad-safari", "iphone-chrome", "ordi-chrome", "ordi-edge", "mac-safari", "ordi-firefox", "ordi-opera"];

  // ctx = { store, natif, fichier, premiere, projets, maintenant, nav, mm } (l'appli le fournit ; tout est facultatif)
  function etat(ctx) {
    ctx = ctx || {}; const nav = ctx.nav || G.navigator, pf = plateforme(nav), r = lit();
    const nat = ctx.natif != null ? !!ctx.natif : natif(), fich = ctx.fichier != null ? !!ctx.fichier : (G.location && G.location.protocol === "file:"), sa = standalone(ctx.mm, nav);
    const forme = nat ? "appli" : fich ? "fichier" : sa ? "installee" : "web";
    return { forme, plateforme: pf, proposable: !!differe && forme === "web", installee: forme === "installee" || installeeIci, notee: !!r.installee, isolee: ISOLEE(pf), guide: GUIDES[pf] || GUIDES.autre, r };
  }
  // le menu montre « Installer l'appli » seulement là où c'est utile
  const utile = (ctx) => { const e = etat(ctx); return (e.forme === "web" || e.forme === "fichier") && !e.installee; };
  async function proposer() {
    const e = differe; if (!e) return "indisponible";
    differe = null;   // une invite ne sert qu'une fois
    try { await e.prompt(); const c = await e.userChoice; if (c && c.outcome === "accepted") { note({ installee: Date.now() }); installeeIci = true; prevenir("installee"); return "acceptee"; } note({ refus: Date.now() }); prevenir("refus"); return "refusee"; }
    catch (er) { return "erreur"; }
  }
  // bandeau sur l'accueil : seulement dans la version en ligne pas encore installée, jamais le premier jour
  // (sauf iPhone ou iPad avec des projets : Safari efface les données d'un site non ouvert depuis 7 jours)
  function rappel(ctx) {
    ctx = ctx || {}; const e = etat(ctx), r = e.r, maint = ctx.maintenant || Date.now();
    if (e.forme !== "web" || e.installee || e.notee || r.jamais || (r.plusTard && maint < r.plusTard)) return null;
    if (INVITE.has(e.plateforme) ? !e.proposable : (e.guide.impossible && !e.proposable)) return null;
    const ios = /^(iphone|ipad)-/.test(e.plateforme);
    if (ios && (ctx.projets || 0) > 0) return { type: "guide", e };
    if (!ctx.premiere || maint - ctx.premiere < 20 * 3600e3) return null;
    return { type: e.proposable ? "proposer" : "guide", e };
  }
  const appareil = (pf) => /^ordi|^mac/.test(pf) ? "ordinateur" : /^ipad/.test(pf) ? "iPad" : /^iphone/.test(pf) ? "iPhone" : "téléphone";
  function rappelHTML(ctx, esc, r) {
    r = r || rappel(ctx); if (!r) return "";
    const pf = r.e.plateforme, ios = /^(iphone|ipad)-/.test(pf);
    const texte = ios ? `<b>📲 Ajoute l'appli à l'écran d'accueil de ton ${appareil(pf)}</b> : elle s'ouvrira comme une vraie appli, même sans Internet, et Safari n'effacera plus tes projets au bout de 7 jours sans visite.`
      : `<b>📲 Installe l'appli sur ton ${appareil(pf)}</b> : une icône comme une vraie appli, en plein écran, même sans Internet.`;
    const action = r.type === "proposer" ? `<button class="btn" data-inst-act="installer" style="padding:4px 14px">Installer</button>` : `<button class="btn" data-inst-act="guide" style="padding:4px 14px">Comment faire (30 s)</button>`;
    return `<div class="note noprint" id="instNote" role="region" aria-label="Installer l'appli">${texte}<div class="btns" style="margin:6px 0 0;align-items:center">${action}${r.type === "guide" ? ` <a href="#" data-inst-act="deja">c'est déjà fait</a> ·` : ""} <a href="#" data-inst-act="tard">plus tard</a> · <a href="#" data-inst-act="jamais">ne plus me le dire</a></div><div class="muted" data-inst-msg aria-live="polite"></div></div>`;
  }
  // hooks = { page() : ouvre la page « Installer l'appli », fin(texte) : message après installation, retire() }
  function bind(el, ctx, hooks) {
    hooks = hooks || {}; if (!el) return;
    el.querySelectorAll("[data-inst-act]").forEach((b) => b.onclick = async (ev) => {
      ev.preventDefault(); const a = b.getAttribute("data-inst-act"), msg = el.querySelector("[data-inst-msg]");
      if (a === "guide") { if (hooks.page) hooks.page(); return; }
      if (a === "tard") { note({ plusTard: Date.now() + PLUS_TARD }); el.remove(); return; }
      if (a === "jamais") { note({ jamais: true }); el.remove(); return; }
      if (a === "deja") { note({ installee: Date.now() }); el.remove(); if (hooks.fin) hooks.fin("Parfait : ouvre l'appli par son icône."); return; }
      if (a === "installer") {
        const res = await proposer();
        if (res === "acceptee") { el.remove(); if (hooks.fin) hooks.fin("📲 Appli installée : retrouve-la sur ton écran d'accueil."); }
        else if (res === "refusee") el.remove();
        else if (hooks.page) hooks.page();   // l'invite n'est plus disponible : le pas-à-pas prend le relais
        else if (msg) msg.textContent = "L'installation n'est pas disponible pour l'instant : menu ☰ › Installer l'appli.";
      }
    });
  }
  // première ouverture de l'appli installée sur iPhone, iPad ou Mac (Safari) : elle démarre vide, ses projets sont restés dans le navigateur
  function bienvenue(ctx) {
    ctx = ctx || {}; const e = etat(ctx);
    return e.forme === "installee" && e.isolee && !(ctx.projets || 0) && !e.r.bienvenueVue;
  }
  const vueBienvenue = () => note({ bienvenueVue: Date.now() });
  const ol = (L, esc) => `<ol style="margin:6px 0 0;padding-left:22px">${L.map((x) => `<li style="margin:4px 0">${esc(x)}</li>`).join("")}</ol>`;
  // page « Installer l'appli » (hooks : site = adresse de la version en ligne)
  function pageHTML(ctx, esc, hooks) {
    ctx = ctx || {}; hooks = hooks || {}; const e = etat(ctx), g = e.guide;
    let h = `<h2>📲 Installer l'appli</h2>`;
    if (e.forme === "appli") return h + `<div class="panel" id="instEtat"><p style="margin:0">✔ Tu utilises l'appli Android : elle est déjà installée. Rien à faire.</p><p class="muted" style="margin:6px 0 0">Pour l'installer sur un autre appareil (PC, iPhone, tablette), ouvre la version en ligne sur cet appareil : <a href="#" data-inst-donner>Donner l'appli</a> donne le lien et le QR code.</p></div>`;
    if (e.installee) return h + `<div class="panel" id="instEtat"><p style="margin:0">✔ L'appli est installée sur cet appareil${e.forme === "installee" ? " et tu l'utilises en ce moment" : ""}. Rien d'autre à faire.</p>${e.forme !== "installee" ? `<p class="muted" style="margin:6px 0 0">Ouvre-la désormais par son icône (écran d'accueil, menu Démarrer ou Dock).</p>` : ""}${e.forme === "installee" && e.isolee ? `<p class="muted" style="margin:6px 0 0">Tes projets enregistrés avant dans le navigateur n'apparaissent pas ici ? <a href="#" data-inst-donnees>Récupère-les</a> (fichier de sauvegarde ou compte).</p>` : ""}</div>`;
    h += `<p class="lead">Installée, l'appli a son icône sur ton écran d'accueil (ou dans le menu Démarrer, le Dock), s'ouvre en plein écran comme une vraie appli, marche sans Internet et se met à jour toute seule.</p>`;
    if (e.notee && e.forme === "web") h += `<p class="muted" id="instDeja">Tu l'as déjà installée sur cet appareil ? Ouvre-la par son icône (écran d'accueil, menu Démarrer ou Dock) plutôt que dans le navigateur.</p>`;
    if (e.forme === "fichier") return h + `<div class="panel" id="instEtat"><p style="margin:0">Tu utilises le <b>fichier PC</b> : il marche sans rien installer, mais il ne s'installe pas comme une appli.</p><p style="margin:6px 0 0">Pour avoir l'appli installée sur ton ordinateur, ouvre la <b>version en ligne</b>${hooks.site ? ` (<a href="${esc(hooks.site)}" target="_blank" rel="noopener">${esc(String(hooks.site).replace(/^https:\/\//, ""))}</a>)` : ""} avec Chrome ou Edge, puis menu ☰ › « Installer l'appli ». Pour y retrouver tes projets : <a href="#" data-inst-donnees>Sauvegarder / transférer</a> (fichier de sauvegarde ou compte).</p></div>` + autres(e, esc);
    if (e.proposable) h += `<div class="panel" id="instGo"><p style="margin:0 0 8px">Ton navigateur peut l'installer tout de suite :</p><div class="btns"><button class="btn" id="instBtn">📲 Installer maintenant</button></div><div class="muted" id="instMsg" aria-live="polite"></div></div>`;
    if (e.isolee) h += `<div class="note" id="instIsole"><b>Important sur ${/^mac/.test(e.plateforme) ? "Mac avec Safari" : "iPhone et iPad"} :</b> l'appli installée a sa propre mémoire. Elle démarre vide et ne voit pas les projets enregistrés ici, dans le navigateur. Si tu as déjà des projets :${ol(["Sauvegarde-les d'abord : « Sauvegarder tout dans un fichier » (ou crée un compte gratuit, ils te suivront partout).", "Installe l'appli avec le pas-à-pas ci-dessous.", "Ouvre l'appli par son icône, puis Sauvegarder / transférer › « Restaurer un fichier de sauvegarde » (ou connecte-toi à ton compte)."], esc)}<div class="btns" style="margin-top:6px"><button class="btn sec" data-inst-donnees>Sauvegarder / transférer</button></div></div>`;
    h += `<div class="panel" id="instGuide"><h3 style="margin-top:0">${esc(g.titre)}${e.proposable ? " (sans le bouton)" : ""}</h3>${ol(g.etapes, esc)}${g.note ? `<p class="muted" style="margin:8px 0 0">${esc(g.note)}</p>` : ""}</div>`;
    h += autres(e, esc);
    h += `<p class="muted" style="font-size:13px">L'installation se fait par ton navigateur : l'appli ne télécharge rien d'autre et n'envoie rien. Elle note seulement, sur cet appareil, si tu l'as installée ou si tu préfères ne plus être prévenu.</p>`;
    return h;
  }
  const autres = (e, esc) => `<details class="panel" id="instAutres"><summary><b>Sur un autre appareil ou un autre navigateur</b></summary>${ORDRE.filter((k) => k !== e.plateforme).map((k) => `<h4 style="margin:12px 0 2px">${esc(GUIDES[k].titre)}</h4>${ol(GUIDES[k].etapes, esc)}`).join("")}</details>`;
  // hooks = { donnees(), donner(), fin(texte), rerender() }
  function bindPage(el, ctx, hooks) {
    hooks = hooks || {}; if (!el) return;
    el.querySelectorAll("[data-inst-donnees]").forEach((b) => b.onclick = (ev) => { ev.preventDefault(); if (hooks.donnees) hooks.donnees(); });
    el.querySelectorAll("[data-inst-donner]").forEach((b) => b.onclick = (ev) => { ev.preventDefault(); if (hooks.donner) hooks.donner(); });
    const b = el.querySelector("#instBtn"); if (!b) return;
    b.onclick = async () => {
      b.disabled = true; const m = el.querySelector("#instMsg"), res = await proposer(); b.disabled = false;
      if (res === "acceptee") { if (hooks.fin) hooks.fin("📲 Appli installée : retrouve-la sur ton écran d'accueil."); if (hooks.rerender) hooks.rerender(); }
      else if (res === "refusee") { if (m) m.textContent = "Installation annulée. Tu pourras la refaire avec le pas-à-pas ci-dessous."; const go = el.querySelector("#instGo"); if (go) go.querySelector(".btns").remove(); }
      else if (m) m.textContent = "Le navigateur ne propose plus l'installation pour l'instant : suis le pas-à-pas ci-dessous.";
    };
  }
  G.INSTALL = { etat, utile, proposer, rappel, rappelHTML, bind, bienvenue, vueBienvenue, pageHTML, bindPage, plateforme, standalone, GUIDES, ORDRE, CLE,
    ecoute: (f) => { ecouteurs.push(f); }, _invite: () => !!differe };
})(window);
