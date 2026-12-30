/* Mises à jour : au démarrage (au plus toutes les 30 min, seulement s'il y a Internet), l'appli lit la dernière version
   publiée dans le dépôt public GitHub « atelier-createur-apk » et propose de la télécharger.
   Rien ne s'installe sans l'accord de l'utilisateur : Android demande toujours de confirmer l'installation d'un APK.
   Aucune donnée personnelle n'est envoyée (simple lecture de la page publique de la dernière version).
   9.58 : version Google Play (canal « play », voir canal.js) : rien de tout cela sur le téléphone, le Play Store fait les mises à jour. */
(function (G) {
  "use strict";
  const DEPOT = "Oodadou/atelier-createur-apk";
  const API = `https://api.github.com/repos/${DEPOT}/releases/tags/apk`, PAGE = `https://github.com/${DEPOT}/releases/tag/apk`;
  const APK = `https://github.com/${DEPOT}/releases/download/apk/Atelier-Createur.apk`, SITE = "https://oodadou.github.io/atelier-createur-apk/";
  const web = () => !!G.__WEB;   // version en ligne (GitHub Pages) : c'est le service worker qui la tient à jour
  const lit = () => { try { return JSON.parse(localStorage.getItem("ac_maj")) || {}; } catch (e) { return {}; } };
  const ecrit = (o) => { try { localStorage.setItem("ac_maj", JSON.stringify(Object.assign(lit(), o))); } catch (e) { /* rien */ } };
  const natif = () => !!(G.Capacitor && G.Capacitor.isNativePlatform && G.Capacitor.isNativePlatform());
  const play = () => G.CANAL === "play" && natif();   // appli installée depuis Google Play : aucune mise à jour hors du Play Store
  const actuelle = () => String(G.APP_VERSION || "0");
  const num = (v) => String(v || "").replace(/[^0-9.]/g, "").split(".").filter((x) => x !== "").map((x) => parseInt(x, 10) || 0);
  // « 9.31 » plus récente que « 9.30 » ; « 10.0 » plus récente que « 9.99 »
  function plusRecente(a, b) { const A = num(a), B = num(b); for (let i = 0; i < Math.max(A.length, B.length); i++) { const d = (A[i] || 0) - (B[i] || 0); if (d) return d > 0; } return false; }
  async function derniere() {
    const r = await fetch(API, { headers: { Accept: "application/vnd.github+json" }, cache: "no-store" });
    if (!r.ok) throw new Error(r.status === 404 ? "aucune version publiée" : "GitHub ne répond pas (" + r.status + ")");
    const j = await r.json(), m = String(j.name || "").match(/v?(\d+(?:\.\d+)+)/) || String(j.body || "").match(/v(\d+(?:\.\d+)+)/), as = j.assets || [];
    const apk = as.find((a) => /\.apk$/i.test(a.name || "")), pc = as.find((a) => /PC.*\.(zip|html)$/i.test(a.name || ""));
    return { version: m ? m[1] : null, apk: (apk && apk.browser_download_url) || APK, pc: pc ? pc.browser_download_url : null, date: (apk && apk.updated_at) || j.published_at || null, taille: apk ? apk.size : null };
  }
  function ouvrir(url) { const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); }
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function fenetre(d) {
    if (document.getElementById("majOv")) return;
    const pc = !natif(), lien = pc ? d.pc || PAGE : d.apk, ov = document.createElement("div");
    ov.id = "majOv"; ov.setAttribute("data-ov", "1"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Nouvelle version disponible");
    ov.style.cssText = "position:fixed;inset:0;z-index:20002;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:16px";
    ov.innerHTML = `<div style="background:#fffdf8;max-width:460px;width:100%;border-radius:14px;padding:18px;font-size:16px;box-shadow:0 8px 30px rgba(0,0,0,.35)">
      <b style="font-size:19px;display:block;margin-bottom:6px">Nouvelle version disponible</b>
      <p style="margin:6px 0">Atelier Créateur <b>${esc(d.version)}</b> est sortie (tu as la ${esc(actuelle())}).</p>
      <p class="muted" style="font-size:14px;margin:6px 0">${pc ? (d.pc ? "« Télécharger » récupère la nouvelle version PC (fichier zip) : décompresse-la et ouvre Atelier_Createur_PC.html. Tes données restent dans ton navigateur (et dans ton compte de synchronisation)." : "« Ouvrir la page » affiche la page de téléchargement. La version PC n'y est pas encore : récupère-la dans le dossier de la nouvelle version.") : "« Mettre à jour » lance le téléchargement dans ton navigateur : ouvre ensuite le fichier Atelier-Createur.apk et choisis « Mettre à jour ». Tes projets, ton stock et tes réglages sont conservés."}</p>
      <div class="btns" style="margin-top:10px"><button class="btn" id="majGo">${pc ? (d.pc ? "Télécharger" : "Ouvrir la page") : "Mettre à jour"}</button><button class="btn sec" id="majTard">Plus tard</button></div>
      ${pc ? `<p style="margin:8px 0 0;font-size:13px">Plus simple : la <a href="#" id="majSite">version en ligne</a>, toujours à jour, sans rien télécharger.</p>` : ""}
      <p style="margin:8px 0 0;font-size:13px"><a href="#" id="majJamais">Ne plus proposer cette version</a></p></div>`;
    const fermer = () => { ov.remove(); if (G.navPop) G.navPop(); };
    ov._close = () => { ov.remove(); ecrit({ report: Date.now() + 24 * 3600e3 }); };
    document.body.appendChild(ov); if (G.navPush) G.navPush();
    ov.querySelector("#majGo").onclick = () => { ecrit({ report: Date.now() + 3600e3 }); ov._close = () => {}; fermer(); ouvrir(lien); if (G.toast) G.toast(pc ? "Téléchargement de la nouvelle version…" : "Téléchargement dans le navigateur : ouvre ensuite le fichier .apk", 4500); };
    ov.querySelector("#majTard").onclick = () => { ecrit({ report: Date.now() + 24 * 3600e3 }); ov._close = () => {}; fermer(); };
    if (ov.querySelector("#majSite")) ov.querySelector("#majSite").onclick = (e) => { e.preventDefault(); ov._close = () => {}; fermer(); ouvrir(SITE); };
    ov.querySelector("#majJamais").onclick = (e) => { e.preventDefault(); ecrit({ ignore: d.version }); ov._close = () => {}; fermer(); };
  }
  // auto : vérification discrète au démarrage ; force : bouton « Rechercher maintenant » (renvoie un message)
  async function verifier(force) {
    if (play()) return force ? "Version Google Play : les mises à jour arrivent par le Play Store (Play Store › ton profil › Gérer les applis et l'appareil)." : null;
    if (web()) {   // en ligne : demande au navigateur de relire la version publiée
      if (!force) return null; if (!REG) return "Version en ligne : elle se met à jour toute seule.";
      try { await REG.update(); } catch (e) { return "Impossible de vérifier : " + (navigator.onLine === false ? "pas de connexion Internet." : e.message); }
      return REG.waiting || REG.installing ? "Nouvelle version en cours d'installation : touche « Recharger » quand le bandeau apparaît." : "Tu as la dernière version ✔ (" + actuelle() + ").";
    }
    const s = lit();
    if (!force) {
      if (s.auto === false || navigator.onLine === false) return null;
      if (navigator.webdriver && !G.__testMaj) return null;   // tests automatiques : pas d'appel réseau réel
      if (s.t && Date.now() - s.t < 30 * 60e3 && !(s.dispo && plusRecente(s.dispo, actuelle()))) return null;   // au plus une lecture GitHub toutes les 30 min
      if (s.report && Date.now() < s.report) return null;
    }
    let d;
    try { d = await derniere(); } catch (e) { if (force) return "Impossible de vérifier : " + (navigator.onLine === false ? "pas de connexion Internet." : e.message); return null; }
    ecrit({ t: Date.now(), dispo: d.version });
    if (!d.version) return force ? "Version publiée illisible : réessaie plus tard." : null;
    if (!plusRecente(d.version, actuelle())) return force ? "Tu as la dernière version ✔ (" + actuelle() + ")." : null;
    if (!force && s.ignore === d.version) return null;
    const montre = () => { if (document.querySelector("[data-ov]:not(#majOv)")) { setTimeout(montre, 4000); return; } fenetre(d); };   // attend qu'une autre fenêtre soit fermée
    montre();
    return "Nouvelle version " + d.version + " disponible.";
  }
  // ---------- version en ligne : service worker (hors ligne + mise à jour dès la publication) ----------
  let REG = null, voulu = false;
  function bandeau() {
    if (document.getElementById("majWeb")) return; const b = document.createElement("div"); b.id = "majWeb"; b.setAttribute("role", "alert");
    // bandeau bien visible tout en haut de l'écran (au-dessus de l'en-tête de l'appli)
    b.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:20003;background:#c2410c;color:#fff;border-bottom:3px solid #fb923c;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;box-shadow:0 3px 14px rgba(0,0,0,.35);display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:center;font-size:16px";
    b.innerHTML = `<b>🔄 Nouvelle version d'Atelier Créateur prête</b><button class="btn" id="majWebGo" style="background:#fff;color:#c2410c;font-weight:700">Recharger maintenant</button><button id="majWebX" aria-label="Plus tard" title="Plus tard (la nouvelle version sera là à la prochaine ouverture)" style="background:none;border:0;color:#fff;font-size:24px;line-height:1;cursor:pointer;padding:0 4px">×</button>`; document.body.appendChild(b);
    b.querySelector("#majWebGo").onclick = () => { voulu = true; if (REG && REG.waiting) REG.waiting.postMessage("activer"); else location.reload(); };
    b.querySelector("#majWebX").onclick = () => b.remove();
  }
  if (web() && "serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (voulu) location.reload(); });
    G.addEventListener("load", () => navigator.serviceWorker.register("sw.js").then((reg) => {
      REG = reg; const guette = (w) => w && w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) bandeau(); });
      if (reg.waiting && navigator.serviceWorker.controller) bandeau();
      reg.addEventListener("updatefound", () => guette(reg.installing));
      setInterval(() => { if (navigator.onLine !== false) reg.update().catch(() => {}); }, 3600e3);
    }).catch(() => {}));
  }
  // retour dans l'appli (téléphone sorti de l'arrière-plan, onglet du navigateur revenu au premier plan) : on revérifie
  let verifWeb = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || navigator.onLine === false || play()) return;
    if (web()) { if (REG && Date.now() - verifWeb > 10 * 60e3) { verifWeb = Date.now(); REG.update().catch(() => {}); } }
    else verifier(false);   // même délai de 30 min entre deux lectures de GitHub
  });
  const etat = () => { const s = lit(); return { auto: s.auto !== false, t: s.t || null, dispo: s.dispo || null, ignore: s.ignore || null, web: web(), play: play(), site: SITE }; };
  const setAuto = (v) => ecrit({ auto: !!v });
  G.MAJ = { verifier, derniere, plusRecente, etat, setAuto, APK, PAGE, SITE, play };
})(window);
