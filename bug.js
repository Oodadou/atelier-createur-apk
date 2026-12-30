// Atelier Créateur — journal des erreurs (9.62), chargé avant tous les autres fichiers.
// Note les erreurs techniques de l'appli sur cet appareil (30 au plus, jamais synchronisées, sauvegardées ni partagées)
// et prépare le rapport technique de « Signaler un problème » : version, appareil, derniers écrans, dernières erreurs.
// Rien de secret : clés, jetons, adresses mail, adresses du réseau, chemins de l'ordinateur et sujets ntfy sont retirés
// dès que l'erreur est notée ; l'appli retire en plus les Wi-Fi et noms secrets qu'elle connaît avant tout envoi.
(function (G) {
  "use strict";
  const VERSION = "9.66";   // même numéro qu'APP_VERSION (app.js) : vérifié par t_bug.js
  const CLE = "ac_bug_journal", MAX = 30, MAXM = 300, MAXS = 1500, TAILLE = 30000, PAR_SESSION = 50;
  let LS = null; try { LS = G.localStorage; } catch (e) { LS = null; }
  const lit = () => { try { const v = LS && LS.getItem(CLE), L = v ? JSON.parse(v) : []; return Array.isArray(L) ? L : []; } catch (e) { return []; } };
  const ecrit = (L) => { try { if (LS) LS.setItem(CLE, JSON.stringify(L)); return true; } catch (e) { return false; } };   // mémoire pleine : tant pis

  // ---------- secrets retirés dès la capture ----------
  function nettoie(t) {
    let s = String(t == null ? "" : t);
    s = s.replace(/(Bearer\s+)[A-Za-z0-9._~+\/=-]+/gi, "$1(retiré)");
    s = s.replace(/\b(?:sk-ant-[A-Za-z0-9_-]{8,}|sk-[A-Za-z0-9_-]{10,}|AIza[0-9A-Za-z_-]{20,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|ya29\.[A-Za-z0-9._-]{20,}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,})/g, "(clé retirée)");
    s = s.replace(/([?&#;](?:key|token|access_token|id_token|idToken|refresh_token|refreshToken|auth|apikey|api_key|password|pwd|mdp|oobCode|code|secret|sig)=)[^&#\s"';]*/gi, "$1(retiré)");
    s = s.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[A-Za-z]{2,}\b(?!:\d)/g, "(adresse mail)");   // pas « fonction@fichier.js:12:3 » (pile de Safari et Firefox)
    s = s.replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, "<adresse IP>");
    s = s.replace(/\b(?:[0-9a-f]{2}[:-]){5}[0-9a-f]{2}\b/gi, "<adresse MAC>");
    s = s.replace(/([A-Za-z]:[\\\/]+(?:Users|Utilisateurs|Documents and Settings)[\\\/]+)[^\\\/\s"'<>]+/gi, "$1…");
    s = s.replace(/(\/(?:Users|home|storage\/emulated\/\d+|data\/user\/\d+)\/)[^\/\s"'<>]+/g, "$1…");
    s = s.replace(/(ntfy\.sh\/)[\w-]+/gi, "$1(sujet)");
    return s;
  }
  // pile d'appels : nom du fichier seulement (ni le chemin de l'appareil, ni l'adresse du site), 12 lignes au plus
  function pile(s) {
    const t = String(s || "").replace(/(?:https?|file|capacitor|blob|content):\/\/[^\s()]*?\/([^\/\s()?#]+)(?:\?[^\s():]*)?(?=:\d)/g, "$1");
    return nettoie(t).split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 12).join("\n").slice(0, MAXS);
  }
  const court = (s, n) => { s = String(s == null ? "" : s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };

  // ---------- écrans visités (le dernier est noté avec chaque erreur) ----------
  let courant = "démarrage"; const fil = [];
  function ecran(nom) {
    nom = court(nettoie(nom || "?"), 80); courant = nom;
    if (fil[fil.length - 1] !== nom) { fil.push(nom); if (fil.length > 10) fil.shift(); }
  }

  // ---------- noter une erreur ----------
  let nSession = 0, enCours = false, demarree = false;
  const BRUIT = [/ResizeObserver loop/i, /^(?:Uncaught )?Script error\.?$/i, /Extension context invalidated/i, /(?:chrome|moz|safari|safari-web)-extension:\/\//i];
  function note(origine, err, vue) {
    if (enCours) return null; enCours = true;
    try {
      let m = "", s = "";
      if (err && typeof err === "object") { m = err.message != null ? String(err.message) : ""; if (err.name && m.indexOf(err.name) !== 0 && err.name !== "Error") m = err.name + ": " + m; s = err.stack || ""; if (!m) { try { m = JSON.stringify(err); } catch (e) { m = String(err); } } }
      else m = err == null ? "(sans message)" : String(err);
      if (BRUIT.some((r) => r.test(m) || r.test(s))) return null;
      m = court(nettoie(m), MAXM) || "(sans message)"; s = pile(s);
      const e = { t: Date.now(), v: VERSION, o: String(origine || "erreur").slice(0, 20), m, s, vue: court(vue ? nettoie(vue) : courant, 80), n: 1 };
      const sig = e.o + "|" + e.m + "|" + (e.s.split("\n")[1] || e.s.split("\n")[0] || "");
      const L = lit(), i = L.findIndex((x) => x && (x.o + "|" + x.m + "|" + (String(x.s || "").split("\n")[1] || String(x.s || "").split("\n")[0] || "")) === sig);
      if (i >= 0) { const x = L.splice(i, 1)[0]; e.n = (Number(x.n) || 1) + 1; }
      L.push(e); while (L.length > MAX) L.shift();
      while (L.length > 1 && JSON.stringify(L).length > TAILLE) L.shift();
      nSession++;
      if (nSession <= PAR_SESSION) ecrit(L);   // une boucle d'erreurs ne doit pas user la mémoire : 50 écritures par session au plus
      return e;
    } catch (er) { return null; } finally { enCours = false; }
  }
  G.addEventListener("error", (ev) => {
    const t = ev && ev.target;
    if (t && t !== G && t.tagName) {   // fichier qui ne se charge pas (phase de capture) : seulement nos scripts et styles
      if (!/^(SCRIPT|LINK)$/.test(t.tagName) || t.onerror) return;   // charge.js gère ses propres échecs
      const src = t.src || t.href || ""; if (!src || !/^(?:https?:|file:|capacitor:)/.test(src) && src.indexOf("/") < 0) return;
      try { if (src.indexOf(location.origin) !== 0 && /^https?:/.test(src) && location.protocol !== "file:") return; } catch (e) { /* pas d'origine (fichier PC) */ }
      note("fichier", "Fichier introuvable : " + String(src).split("?")[0].split("/").pop());
      return;
    }
    if (!ev) return;
    const err = ev.error || { message: ev.message || "Erreur", stack: ev.filename ? `${ev.message}\n    at ${ev.filename}:${ev.lineno || 0}:${ev.colno || 0}` : "" };
    if (!ev.error && ev.message) err.message = String(ev.message).replace(/^Uncaught\s+/, "");
    note("erreur", err);
  }, true);
  G.addEventListener("unhandledrejection", (ev) => {
    const r = ev ? ev.reason : null;
    if (r && r.name === "AbortError") return;   // requête annulée exprès
    note("promesse", r == null ? "Promesse rejetée sans raison" : r);
  });

  // ---------- rapport technique (texte simple, en français) ----------
  const deux = (n) => String(n).padStart(2, "0");
  const date = (t) => { const d = new Date(t); return `${deux(d.getDate())}/${deux(d.getMonth() + 1)}/${d.getFullYear()} ${deux(d.getHours())}:${deux(d.getMinutes())}`; };
  function natif() { const C = G.Capacitor; try { return !!(C && C.isNativePlatform && C.isNativePlatform()); } catch (e) { return false; } }
  function forme() {
    if (natif()) return "appli Android";
    let inst = false; try { inst = G.navigator.standalone === true || !!(G.matchMedia && G.matchMedia("(display-mode: standalone)").matches); } catch (e) { inst = false; }
    if (location.protocol === "file:") return "fichier PC";
    return inst ? "version en ligne installée" : "version en ligne (navigateur)";
  }
  // système et navigateur, sans le modèle du téléphone
  function appareil(ua, tactile) {
    ua = String(ua || ""); let r;
    const m = (re) => (r = re.exec(ua));
    const os = m(/Android ([\d.]+)/) ? "Android " + r[1].split(".")[0]
      : m(/(iPhone|iPad|iPod).*? OS (\d+)/) ? r[1] + " (iOS " + r[2] + ")"
      : m(/Windows NT 10/) ? "Windows 10 ou 11" : m(/Windows NT ([\d.]+)/) ? "Windows " + r[1]
      : m(/CrOS/) ? "ChromeOS" : m(/Mac OS X (\d+)[._](\d+)/) ? (tactile > 1 ? "iPad (iPadOS)" : "macOS " + r[1] + "." + r[2])
      : m(/Linux/) ? "Linux" : "système inconnu";
    const nav = m(/EdgA?\/(\d+)/) ? "Edge " + r[1] : m(/OPR\/(\d+)/) ? "Opera " + r[1] : m(/SamsungBrowser\/(\d+)/) ? "Samsung Internet " + r[1]
      : m(/(?:Firefox|FxiOS)\/(\d+)/) ? "Firefox " + r[1] : m(/CriOS\/(\d+)/) ? "Chrome " + r[1] + " (iOS)" : m(/Chrome\/(\d+)/) ? "Chrome " + r[1]
      : m(/Version\/(\d+)[\d.]*.*Safari/) ? "Safari " + r[1] : "navigateur inconnu";
    return os + " · " + nav + (/; wv\)/.test(ua) ? " (WebView)" : "") + (/HeadlessChrome/.test(ua) ? " (navigateur piloté)" : "");
  }
  // lignes : [[libellé, valeur], …] données par l'appli ; masque : fonction qui retire en plus les secrets connus de l'appli
  function rapport(o) {
    o = o || {}; const N = G.navigator || {}, sc = G.screen || {}, L = lit();
    const ver = G.APP_VERSION || VERSION;
    const t = [`Atelier Créateur ${ver} — rapport technique (${date(Date.now())})`,
      `Forme : ${forme()}${G.CANAL ? " · canal " + G.CANAL : ""}`,
      `Appareil : ${appareil(N.userAgent, N.maxTouchPoints)}`,
      `Écran : ${G.innerWidth || "?"} × ${G.innerHeight || "?"} px (× ${String(Math.round((G.devicePixelRatio || 1) * 100) / 100).replace(".", ",")}${sc.width ? `, écran ${sc.width} × ${sc.height}` : ""}) · ${N.language || "?"} · ${N.onLine === false ? "hors ligne" : "en ligne"}`];
    (o.lignes || []).forEach((l) => { if (l && l[1] != null && l[1] !== "") t.push(`${l[0]} : ${l[1]}`); });
    t.push(`Derniers écrans : ${fil.length ? fil.join(" → ") : courant}`);   // « › » sert déjà dans un nom d'écran (catalogue › fiche …)
    t.push(L.length ? `Erreurs notées sur cet appareil (${L.length}, la plus récente en premier) :` : "Erreurs notées sur cet appareil : aucune");
    L.slice().reverse().slice(0, o.nb || 10).forEach((e, i) => {
      t.push(`${i + 1}) ${date(e.t)} · v${e.v || "?"} · ${e.o || "erreur"} · écran « ${e.vue || "?"} »${e.n > 1 ? ` · ${e.n} fois` : ""}`);
      t.push("   " + (e.m || ""));
      if (e.s) String(e.s).split("\n").filter((l) => l && l !== e.m && !(e.m && l.length > 3 && e.m.indexOf(l) >= 0) && !(e.m && l.slice(-e.m.length) === e.m)).slice(0, 6).forEach((l) => t.push("   " + l));
    });
    let s = t.join("\n");
    try { if (o.masque) s = o.masque(s); } catch (e) { /* le masque de base a déjà été passé */ }
    return s.slice(0, o.max || 8000);
  }

  // ---------- l'appli ne démarre pas : écran de secours sans aucune dépendance ----------
  function echec() {
    if (demarree || !G.document || !document.body || document.getElementById("bugEchec")) return;
    const d = document.createElement("div"); d.id = "bugEchec"; d.setAttribute("role", "alert");
    d.style.cssText = "position:fixed;inset:0;z-index:30000;background:#fffaf2;color:#222;padding:22px;overflow:auto;font:16px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
    d.innerHTML = '<h2 style="margin-top:0">😕 L\'appli n\'a pas pu démarrer</h2><p>Tes projets et tes réglages sont toujours dans l\'appareil : rien n\'est perdu.</p>'
      + '<ol><li>Appuie sur « Recharger ».</li><li>Si ça recommence, vérifie ta connexion Internet puis recharge encore : une mise à jour se termine peut-être.</li>'
      + '<li>Toujours rien ? Appuie sur « Copier le rapport » et envoie-le à la personne qui t\'a donné l\'appli (ou garde-le pour le menu ☰ › Signaler un problème).</li></ol>'
      + '<p><button id="bugRe" style="font-size:16px;padding:9px 16px;margin:0 8px 8px 0">↻ Recharger</button><button id="bugCp" style="font-size:16px;padding:9px 16px;margin:0 8px 8px 0">📋 Copier le rapport</button><span id="bugMsg" role="status"></span></p>'
      + '<pre id="bugTx" style="white-space:pre-wrap;word-break:break-word;font-size:12px;background:#f3eee6;padding:8px;border-radius:6px"></pre>';
    document.body.appendChild(d);
    const tx = rapport({ nb: 5 }); d.querySelector("#bugTx").textContent = tx;
    d.querySelector("#bugRe").onclick = () => location.reload();
    d.querySelector("#bugCp").onclick = async () => {
      let ok = false; try { await G.navigator.clipboard.writeText(tx); ok = true; } catch (e) {
        const ta = document.createElement("textarea"); ta.value = tx; ta.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(ta); ta.select(); try { ok = document.execCommand("copy"); } catch (e2) { ok = false; } ta.remove(); }
      d.querySelector("#bugMsg").textContent = ok ? "Rapport copié." : "Copie impossible : sélectionne le texte ci-dessous.";
    };
  }
  // l'appli appelle BUG.demarree() après son premier écran ; sinon, au bout de 10 s s'il y a eu une erreur, ou de 30 s
  const t0 = nSession;
  setTimeout(() => { if (!demarree && nSession > t0) echec(); }, 10000);
  setTimeout(() => { if (!demarree) echec(); }, 30000);

  G.BUG = {
    note, ecran, rapport, nettoie, pile, appareil, forme,
    journal: () => lit(),
    efface: () => { try { if (LS) LS.removeItem(CLE); } catch (e) { /* rien */ } return true; },
    demarree: () => { demarree = true; const d = G.document && document.getElementById("bugEchec"); if (d) d.remove(); },
    session: () => nSession, fil: () => fil.slice(), etat: () => ({ demarree, session: nSession, ecran: courant }), CLE, MAX, VERSION
  };
})(window);
