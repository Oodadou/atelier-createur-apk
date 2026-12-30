/* Atelier Créateur — lecture.js (9.66) : des pages longues plus faciles à lire.
   - « Sommaire » : une rangée de puces en haut de la page, chacune mène à une partie (et l'ouvre si elle est repliée) ;
   - parties secondaires repliées : leur titre reste visible, le contenu s'ouvre au toucher ; une partie ouverte le reste
     quand la page se redessine (réglage changé) ;
   - rien n'est retiré : le PDF, l'impression et l'export HTML contiennent tout (les parties repliées s'ouvrent le temps
     de l'export ou de l'impression).
   Utilisé par app.js : fiches du catalogue, montages, fiches savoir-faire, Réglages. */
(function (G) {
  "use strict";
  const OUVERTS = new Set();   // parties ouvertes par l'utilisateur (clé = titre sans les parenthèses)
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // titre lisible : sans pictogramme au début, sans compteur (« 0 / 13 ✔ ») ni précision entre parenthèses
  function propre(h) {
    let t = "";
    if (h && h.childNodes) h.childNodes.forEach((n) => { if (n.nodeType === 3 || (n.nodeType === 1 && !/muted|cab-prog|badge|lec-n/.test(n.className || ""))) t += n.textContent; });
    else t = String(h || "");
    return t.replace(/\(.*$/, "").replace(/^[^\p{L}\p{N}]+/u, "").replace(/\s+/g, " ").trim();
  }
  const cle = (t) => propre(t).toLowerCase();
  const slug = (t) => "lec-" + (cle(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "partie");
  // noms courts des puces pour les parties qui reviennent souvent
  const COURTS = [[/^plan de montage/i, "Montage"], [/^liste de débit/i, "Débit"], [/^pièces à fabriquer/i, "Pièces"], [/^liste de courses/i, "Courses"],
    [/^plan de découpe/i, "Découpe"], [/^machines et outils/i, "Outils"], [/^pour aller plus loin/i, "Plus loin"], [/^fabrication pas à pas/i, "Étapes"],
    [/^ponçage et finition/i, "Finition"], [/^gabarit \/ plan/i, "Gabarit"], [/^le faire en impression 3d/i, "Impression 3D"], [/^à imprimer en 3d/i, "À imprimer"],
    [/^outils que tu peux fabriquer/i, "Outils à fabriquer"], [/^électronique pour ce projet/i, "Électronique"], [/^autres fournitures/i, "Fournitures"],
    [/^matériel et matériaux/i, "Matériel"], [/^modèles à fabriquer/i, "Modèles"], [/^réalisation clé en main/i, "Réglages du montage"],
    [/^les (deux|trois|quatre|cinq) niveaux/i, "Niveaux"], [/^comment c'est conçu/i, "Conception"], [/^schéma d'alimentation/i, "Alimentation"],
    [/^schéma de câblage/i, "Schéma"], [/^câblage pas à pas/i, "Câblage pas à pas"], [/^bilan d'alimentation/i, "Bilan alim."],
    [/^liaisons dans/i, "Liaisons"], [/^implantation dans/i, "Implantation"], [/^coffret et implantation/i, "Coffret"], [/^câbles extérieurs/i, "Câbles"],
    [/^nomenclature/i, "Composants"], [/^montage pas à pas/i, "Montage"], [/^essais avant/i, "Essais"], [/^à fabriquer pour ce montage/i, "À fabriquer"],
    [/^pièces à imprimer/i, "À imprimer"], [/^ce que fait le montage/i, "Ce qu'il fait"], [/^conseils d'impression/i, "Conseils"],
    [/^préparer le bois de palette/i, "Préparer les palettes"], [/^synchronisation/i, "Synchronisation"], [/^mes données sur cet appareil/i, "Mes données"],
    [/^sauvegarder \/ transférer/i, "Sauvegarde"], [/^mode copier-coller/i, "Mon assistant IA"], [/^mode clé api/i, "Clé API"], [/^mises à jour/i, "Mises à jour"]];
  function etiquette(h) {
    const t = propre(h); for (const [re, c] of COURTS) if (re.test(t)) return c;
    return t.length > 26 ? t.slice(0, 24).replace(/\s+\S*$/, "") + "…" : t;
  }
  // ouvre les parties repliées (et les blocs « plus ») qui contiennent el
  function ouvrirVers(el) { for (let e = el; e && e !== document; e = e.parentElement) if (e.tagName === "DETAILS" && /\blec-(sec|grp|plus)\b/.test(e.className) && !e.open) e.open = true; }
  // va à une partie : l'ouvre, la fait défiler sous le bandeau du haut, la signale un instant et lui donne le focus
  function aller(id) {
    // une partie redessinée (panneau rafraîchi) a perdu son identifiant : on la retrouve par son titre
    // « ?Titre » : la partie dont le titre commence par ce texte
    let el = id[0] === "?" ? [...document.querySelectorAll("#app h3, #app h4")].find((h) => propre(h).toLowerCase().indexOf(id.slice(1).toLowerCase()) === 0) || null : document.getElementById(id);
    if (!el && id[0] !== "?") { el = [...document.querySelectorAll("h3, h4")].find((h) => slug(h) === id.replace(/-\d+$/, "")) || null; if (el) el.id = id; }
    if (!el) return false;
    ouvrirVers(el); if (el.tagName === "DETAILS") el.open = true;
    const doux = !(G.matchMedia && G.matchMedia("(prefers-reduced-motion: reduce)").matches);
    el.scrollIntoView({ behavior: doux ? "smooth" : "auto", block: "start" });
    const cible = el.tagName === "DETAILS" ? el.querySelector("summary") || el : el;
    if (!cible.hasAttribute("tabindex") && !/^(A|BUTTON|SUMMARY|INPUT|SELECT|TEXTAREA)$/.test(cible.tagName)) cible.setAttribute("tabindex", "-1");
    try { cible.focus({ preventScroll: true }); } catch (e) { /* rien */ }
    el.classList.remove("lec-flash"); void el.offsetWidth; el.classList.add("lec-flash"); setTimeout(() => el.classList.remove("lec-flash"), 1700);
    return true;
  }
  // replie une partie : le titre h et tout ce qui le suit jusqu'au prochain titre de même niveau (ou plus haut)
  function replier(h, classe) {
    if (!h || !h.parentNode || (h.parentNode.tagName === "SUMMARY")) return null;
    const niv = Number(h.tagName[1]) || 3, d = document.createElement("details"), s = document.createElement("summary"), k = cle(h);
    d.className = classe || "lec-sec"; d.dataset.lec = k;
    h.parentNode.insertBefore(d, h); s.appendChild(h); d.appendChild(s);
    for (let n = d.nextSibling; n;) {
      const nx = n.nextSibling;
      if (n.nodeType === 1 && (/^H[1-6]$/.test(n.tagName) && Number(n.tagName[1]) <= niv || n.classList.contains("lec-stop") || n.tagName === "DETAILS" && /\blec-(sec|grp)\b/.test(n.className))) break;
      d.appendChild(n); n = nx;
    }
    if (OUVERTS.has(k)) d.open = true;
    d.addEventListener("toggle", () => { if (d.open) OUVERTS.add(k); else OUVERTS.delete(k); });
    return d;
  }
  // puces du sommaire ; cibles : [{ id, label }]
  function sommaire(nav, cibles, titre) {
    if (!nav) return;
    const ok = cibles.length >= 3;
    nav.hidden = !ok; nav.classList.add("lec-som", "noprint");
    if (!nav.getAttribute("aria-label")) nav.setAttribute("aria-label", "Sommaire de la page");
    nav.innerHTML = ok ? `<span class="lec-somt">${esc(titre || "Aller à")}</span>` + cibles.map((c) => `<a href="#${esc(c.id)}" data-lec-va="${esc(c.id)}">${esc(c.label)}</a>`).join("") : "";
  }
  // titres des parties d'un conteneur : h3 enfants directs, et h3 en tête d'un .panel enfant direct
  function parties(cont) {
    return [...cont.children].map((c) => c.tagName === "H3" ? c : c.tagName === "DETAILS" && /\blec-sec\b/.test(c.className) ? c.querySelector(":scope > summary > h3") : c.classList && c.classList.contains("panel") ? c.querySelector(":scope > h3") : null).filter(Boolean);
  }
  // parties secondaires repliées par défaut (le titre reste visible)
  const SECONDAIRES = /^(assemblages|pour aller plus loin|entretien|outils que tu peux fabriquer|savoir-faire lié|électronique pour ce projet|le faire en impression 3d|à imprimer en 3d|autres fournitures|préparer le bois de palette|comment c'est conçu|schéma d'alimentation|bilan d'alimentation|liaisons dans|implantation dans|coffret et implantation|câbles extérieurs|les (deux|trois|quatre|cinq) niveaux|à fabriquer pour ce montage|voir aussi|il sert aussi pour|conseils d'impression)/i;
  let patche = false;
  function patcher() {
    if (patche) return; patche = true;
    // export PDF : tout ouvert le temps de l'export
    const P = G.PDFX;
    if (P && P.exportPDF) { const o = P.exportPDF; P.exportPDF = async function (titre, racine) { const L = racine && racine.querySelectorAll ? [...racine.querySelectorAll("details.lec-sec:not([open]), details.lec-grp:not([open])")] : []; L.forEach((d) => { d.open = true; }); try { return await o.apply(this, arguments); } finally { L.forEach((d) => { d.open = false; }); } }; }
    // un lien de l'appli qui fait défiler vers un endroit replié l'ouvre d'abord
    const sv = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function () { ouvrirVers(this); return sv.apply(this, arguments); };
    // impression : tout ouvert, puis refermé
    let imp = [];
    G.addEventListener("beforeprint", () => { imp = [...document.querySelectorAll("details.lec-sec:not([open]), details.lec-grp:not([open])")]; imp.forEach((d) => { d.open = true; }); });
    G.addEventListener("afterprint", () => { imp.forEach((d) => { d.open = false; }); imp = []; });
    document.addEventListener("click", (e) => { const a = e.target && e.target.closest && e.target.closest("[data-lec-va]"); if (!a) return; e.preventDefault(); aller(a.dataset.lecVa); });
  }
  /* page longue : o.som = <nav> du sommaire (sinon créé dans la page, après l'en-tête), o.plus = cibles ajoutées en tête,
     o.replier = expression des titres à replier (par défaut SECONDAIRES ; false = rien), o.min = nombre de parties à partir
     duquel on replie (6 par défaut) */
  function page(cont, o) {
    if (!cont) return null; o = o || {}; patcher();
    const hs = parties(cont), vus = new Set(), cibles = (o.plus || []).slice();
    cibles.forEach((c) => vus.add(c.id));
    hs.forEach((h) => { let id = h.id || slug(h), i = 2; if (!h.id) { while (vus.has(id) || (document.getElementById(id) && document.getElementById(id) !== h)) id = slug(h) + "-" + i++; h.id = id; } vus.add(h.id); cibles.push({ id: h.id, label: etiquette(h) }); });
    const re = o.replier === false ? null : o.replier || SECONDAIRES;
    let n = 0;
    if (re && hs.length >= (o.min || 6)) hs.forEach((h) => { if (h.parentElement === cont && re.test(propre(h)) && replier(h)) n++; });
    let nav = o.som;
    if (!nav) {
      nav = cont.querySelector(":scope > nav.lec-som") || document.createElement("nav");
      if (!nav.parentNode) { const ap = o.apres || [...cont.children].filter((c) => c.matches("p.lead, p.yt, .muted:first-child, h2")).pop(); if (ap && ap.nextSibling) cont.insertBefore(nav, ap.nextSibling); else if (ap) cont.appendChild(nav); else cont.insertBefore(nav, cont.firstChild); }
    }
    sommaire(nav, cibles, o.titre);
    return { cibles, replies: n, nav };
  }
  // groupes repliés (Réglages › Mon atelier) : chaque h4 et sa liste ; le titre dit combien de cases sont cochées
  function groupes(cont, sel) {
    if (!cont) return 0; patcher(); let n = 0;
    [...cont.querySelectorAll(sel || ":scope > h4")].forEach((h) => {
      const d = replier(h, "lec-grp"); if (!d) return; n++;
      const maj = () => { const c = d.querySelectorAll("input[type=checkbox]"), k = [...c].filter((x) => x.checked).length; let s = h.querySelector(".lec-n"); if (!c.length) return; if (!s) { s = document.createElement("span"); s.className = "lec-n"; h.appendChild(s); } s.textContent = ` (${k} sur ${c.length})`; };
      maj(); d.addEventListener("change", maj);
    });
    return n;
  }
  G.LECTURE = { page, groupes, replier, sommaire, aller, ouvrirVers, etiquette, propre, SECONDAIRES, OUVERTS, _test: { slug, cle, parties } };
})(window);
