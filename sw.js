/* Atelier Créateur en ligne — service worker version 9.42, contenu 4997c1bd71 (fabriqué par outils/build_web.py) */
const VERSION = "9.42", CACHE = "atelier-" + VERSION + "-4997c1bd71", FICHIERS = ["./", "app.js", "assistant.js", "ble.js", "cablage.js", "calculs.js", "carte.js", "catalogue2.js", "catalogue3.js", "commerce.js", "composants_ref.js", "compstock.js", "confidentialite.html", "config.js", "deco.js", "distillerie.js", "donnees.js", "dossier.js", "elec_kit.js", "electro.js", "engine.js", "entretien.js", "essences.js", "fiches.js", "icon-192.png", "icon-512.png", "inclinaisons.js", "index.html", "jardin.js", "luminaires.js", "machines.js", "maj.js", "metiers.js", "outillage.js", "outils2.js", "partage.js", "pcb_bom.js", "pdf.js", "planning.js", "print3d.js", "prog.js", "radar_xlsx.js", "savefile.js", "stock.js", "sync.js", "tour2.js", "tournage.json", "transfert.js", "vague10.js", "vague11.js", "vague12.js", "vague13.js", "vague14.js", "vague15.js", "vague16.js", "vague17.js", "vague18.js", "vague19.js", "vague20.js", "vague21.js", "vague22.js", "vague23.js", "vague24.js", "vague25.js", "vague26.js", "vague27.js", "vague28.js", "vague29.js", "vague30.js", "vague31.js", "vague32.js", "vague33.js", "vague34.js", "vague35.js", "vague4.js", "vague5.js", "vague6.js", "vague7.js", "vague8.js", "vague9.js", "viewer3d.js", "wifi.js", "xlsx.js", "lib/LICENSE-jsQR.txt", "lib/jsQR.js", "lib/jspdf.umd.min.js", "lib/qrcode.js", "lib/svg2pdf.umd.min.js", "manifest.webmanifest"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: "reload" }))))); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((L) => Promise.all(L.filter((k) => k.startsWith("atelier-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("message", (e) => { if (e.data === "activer") self.skipWaiting(); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // Firebase, GitHub, IA : toujours le réseau
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((res) => {
    if (res.ok && u.pathname.includes("/cartes/")) { const cl = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, cl)); }
    return res;
  }).catch(() => e.request.mode === "navigate" ? caches.match("./") : Response.error())));
});
