/* Mes Wi-Fi (9.41) : le nom et le mot de passe de chaque box, enregistrés une seule fois, puis choisis pour chaque montage connecté.
   - Dans le compte (clé « ac_wifi », synchronisée comme le reste, lisible seulement par son propriétaire grâce aux règles Firestore),
     ou seulement sur cet appareil (clé « ac_wifi_local », jamais envoyée : voir sync.js).
   - Jamais dans un partage de projet, un fichier de sauvegarde ni un transfert par QR code (donnees.js les exclut).
   - Écrits dans le programme seulement quand on le copie ou le télécharge ; à l'écran et à l'impression, le mot de passe est masqué. */
(function (G) {
  "use strict";
  const LS = G.localStorage, COMPTE = "ac_wifi", LOCAL = "ac_wifi_local";
  const lit = (k) => { try { const v = JSON.parse(LS.getItem(k) || "null"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } };
  const ecrit = (k, o) => { try { LS.setItem(k, JSON.stringify(o)); return true; } catch (e) { return false; } };
  const net = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f]/g, "").slice(0, n);

  // tous les Wi-Fi enregistrés : celui par défaut d'abord, puis dans l'ordre où ils ont été ajoutés
  function liste() {
    const L = [];
    [[COMPTE, false], [LOCAL, true]].forEach(([k, local]) => { const o = lit(k);
      Object.keys(o).forEach((id) => { const w = o[id]; if (w && typeof w === "object" && w.ssid) L.push({ id, lieu: String(w.lieu || "Wi-Fi"), ssid: String(w.ssid), mdp: String(w.mdp || ""), defaut: !!w.defaut, n: Number(w.n) || 0, local }); }); });
    return L.sort((a, b) => (b.defaut - a.defaut) || (a.n - b.n) || a.lieu.localeCompare(b.lieu));
  }
  // Wi-Fi d'un montage (réglage « wifi » du montage) : celui choisi, sinon celui par défaut ; « aucun » = à taper dans Arduino IDE
  function choisi(p) {
    const v = p && p.wifi; if (v === "aucun") return null;
    const L = liste(); return (v && L.find((w) => w.id === v)) || L[0] || null;
  }
  function enregistre(w) {
    const ssid = net(w && w.ssid, 32).trim(); if (!ssid) return null;
    const id = (w.id && String(w.id)) || ("w" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
    const c = lit(COMPTE), l = lit(LOCAL), avant = c[id] || l[id] || {}, autres = liste().filter((x) => x.id !== id);
    delete c[id]; delete l[id];
    const e = { lieu: net(w.lieu, 40).trim() || "Wi-Fi", ssid, mdp: net(w.mdp, 64), n: avant.n || Date.now() };
    const defaut = w.defaut === true || (w.defaut !== false && !!avant.defaut) || !autres.length;
    if (defaut) { [c, l].forEach((o) => Object.keys(o).forEach((k) => { if (o[k] && o[k].defaut) { o[k] = Object.assign({}, o[k]); delete o[k].defaut; } })); e.defaut = true; }
    (w.local ? l : c)[id] = e;
    // toujours un Wi-Fi par défaut (le plus ancien) si celui-ci ne l'est plus
    if (!defaut && ![c, l].some((o) => Object.keys(o).some((k) => o[k] && o[k].defaut))) { const p = autres.slice().sort((a, b) => a.n - b.n)[0]; if (p) { const o = p.local ? l : c; if (o[p.id]) o[p.id] = Object.assign({}, o[p.id], { defaut: true }); } }
    ecrit(COMPTE, c); ecrit(LOCAL, l);
    return id;
  }
  function supprime(id) {
    const c = lit(COMPTE), l = lit(LOCAL), etait = (c[id] || l[id] || {}).defaut;
    delete c[id]; delete l[id]; ecrit(COMPTE, c); ecrit(LOCAL, l);
    if (etait) { const L = liste(); if (L.length) enregistre(Object.assign({}, L[0], { defaut: true })); }
  }

  // ---------- dans le programme ----------
  // chaîne C : antislash et guillemet échappés ; les commentaires ne gardent qu'une ligne
  const echapC = (s) => String(s).replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\?\?/g, "?\\?");
  const commentaire = (s) => String(s).replace(/[\r\n]+/g, " ");
  // déclarations du nom et du mot de passe de la box, telles que les écrivent tous les programmes de l'appli
  const RE_NOM = /(const char\* (?:WIFI_NOM|WIFI_SSID) = ")([^"\n]*)(";)([^\n]*)/g, RE_MDP = /(const char\* (?:WIFI_MDP|WIFI_PASS) = ")([^"\n]*)(";)([^\n]*)/g;
  const aWifi = (code) => { RE_NOM.lastIndex = 0; return RE_NOM.test(String(code || "")); };
  // programme qui sort de l'appli (copie, fichier .ino, dossier du projet) : nom et mot de passe écrits
  function dansProgramme(code, w) {
    if (!w || !code || !aWifi(code)) return code;
    return String(code).replace(RE_NOM, (m, a, v, b) => a + echapC(w.ssid) + b + "   // Wi-Fi « " + commentaire(w.lieu) + " » (écrit par l'appli)")
      .replace(RE_MDP, (m, a, v, b) => a + echapC(w.mdp) + b + "   // mot de passe écrit par l'appli : ne partage pas ce programme tel quel");
  }
  // programme affiché ou imprimé : nom de la box visible, mot de passe masqué
  function affiche(code, w) {
    if (!w || !code || !aWifi(code)) return code;
    return String(code).replace(RE_NOM, (m, a, v, b) => a + echapC(w.ssid) + b + "   // Wi-Fi « " + commentaire(w.lieu) + " »")
      .replace(RE_MDP, (m, a) => a + "••••••••\";   // mot de passe : écrit tout seul quand tu copies ou télécharges le programme");
  }
  G.WIFI = { liste, choisi, enregistre, supprime, dansProgramme, affiche, aWifi, echapC, COMPTE, LOCAL };
})(window);
