/* Dossier du projet sur l'ordinateur (9.41) : un dossier par projet, avec ses évolutions.
   - PC (Chrome, Edge, Opera) : un dossier choisi une fois (par exemple « Atelier Créateur » dans Documents) ; l'appli y range
     chaque projet dans son sous-dossier, et chaque nouvelle version du programme dans « versions ». Le dossier choisi est gardé
     sur cet appareil (IndexedDB) ; le navigateur redemande l'autorisation d'écrire une fois par session.
   - Ailleurs (téléphone, Firefox, Safari) : le même contenu en zip.
   Ce module ne fait que lire et écrire ; le contenu (programme, fiche, historique) est préparé par app.js. */
(function (G) {
  "use strict";
  const BASE = "atelier-createur-dossiers", TABLE = "dossiers";
  const api = () => typeof G.showDirectoryPicker === "function" && !!G.indexedDB;
  function idb() {
    return new Promise((ok, ko) => { const r = G.indexedDB.open(BASE, 1); r.onupgradeneeded = () => r.result.createObjectStore(TABLE); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
  }
  async function lire(k) {
    try { const db = await idb(); return await new Promise((ok) => { const t = db.transaction(TABLE).objectStore(TABLE).get(k); t.onsuccess = () => ok(t.result || null); t.onerror = () => ok(null); }); } catch (e) { return null; }
  }
  async function garde(k, v) {
    try { const db = await idb(); await new Promise((ok) => { const t = db.transaction(TABLE, "readwrite"); t.objectStore(TABLE).put(v, k); t.oncomplete = ok; t.onerror = ok; }); return true; } catch (e) { return false; }
  }
  // autorisation d'écrire dans le dossier gardé : déjà donnée, ou demandée (seulement après un clic de l'utilisateur)
  async function permis(h, demander) {
    try { if ((await h.queryPermission({ mode: "readwrite" })) === "granted") return true; return !!demander && (await h.requestPermission({ mode: "readwrite" })) === "granted"; } catch (e) { return false; }
  }
  // dossier racine : celui gardé (choisir = false), ou un nouveau choisi par l'utilisateur (choisir = true)
  let memo = null;   // dossier choisi pendant cette session (aussi gardé dans IndexedDB pour les suivantes)
  async function racine(o) {
    o = o || {};
    if (!o.choisir) { const h = memo || await lire("racine"); if (h) return (await permis(h, o.demander)) ? (memo = h) : null; if (!o.demander) return null; }
    const h = await G.showDirectoryPicker({ id: "atelier-createur", mode: "readwrite", startIn: "documents" });
    memo = h; await garde("racine", h); return h;
  }
  const nomRacine = async () => { const h = memo || await lire("racine"); return h ? h.name : ""; };
  async function dossierDe(dir, chemin, creer) { let d = dir; for (const p of chemin.split("/").filter(Boolean)) d = await d.getDirectoryHandle(p, { create: !!creer }); return d; }
  async function existe(dir, chemin) {
    try { const i = chemin.lastIndexOf("/"), d = i < 0 ? dir : await dossierDe(dir, chemin.slice(0, i)); await d.getFileHandle(chemin.slice(i + 1)); return true; } catch (e) { return false; }
  }
  async function ecrit(dir, chemin, contenu) {
    const i = chemin.lastIndexOf("/"), d = i < 0 ? dir : await dossierDe(dir, chemin.slice(0, i), true);
    const f = await d.getFileHandle(chemin.slice(i + 1), { create: true }), w = await f.createWritable();
    await w.write(contenu); await w.close();
  }
  // range les fichiers d'un projet : [[chemin, contenu, {garder: true = ne pas réécrire s'il existe}]]
  async function ranger(rac, sousDossier, fichiers) {
    const d = await dossierDe(rac, sousDossier, true); let n = 0;
    for (const [chemin, contenu, o] of fichiers) { if (o && o.garder && await existe(d, chemin)) continue; await ecrit(d, chemin, contenu); n++; }
    return n;
  }
  // noms de fichiers et de dossiers : Windows refuse \ / : * ? " < > | ; un croquis Arduino veut des lettres, chiffres et _
  const nomDossier = (s) => String(s || "Projet").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().replace(/[. ]+$/, "").slice(0, 80) || "Projet";
  const nomCroquis = (s) => (String(s || "programme").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40) || "programme").replace(/^(\d)/, "p$1");
  G.DOSSIER = { api, racine, nomRacine, ranger, lire, garde, nomDossier, nomCroquis };
})(window);
