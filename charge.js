/* Bibliothèques lourdes chargées au besoin (9.50) : le PDF (jsPDF + svg2pdf, ≈ 450 Ko) et le lecteur de QR codes
   (jsQR, ≈ 250 Ko) ne sont plus lus au démarrage, mais au premier PDF ou au premier scan : l'appli démarre plus vite.
   Version PC (un seul fichier) : les bibliothèques y sont en texte (<script type="text/plain" data-lib="…">, voir
   outils/build_pc.py) et ne sont lues qu'à ce moment-là ; ailleurs (appli Android, version en ligne), le fichier lib/…
   est chargé (la version en ligne le garde hors ligne comme les autres fichiers). */
(function (G) {
  "use strict";
  const LOTS = { pdf: ["lib/jspdf.umd.min.js", "lib/svg2pdf.umd.min.js"], qr: ["lib/jsQR.js"] };
  const PRET = { "lib/jspdf.umd.min.js": () => !!G.jspdf, "lib/svg2pdf.umd.min.js": () => !!G.svg2pdf || !!(G.jspdf && G.jspdf.jsPDF && G.jspdf.jsPDF.API && G.jspdf.jsPDF.API.svg), "lib/jsQR.js": () => !!G.jsQR };
  const vus = {};
  function un(src) {
    if (PRET[src] && PRET[src]()) return Promise.resolve();
    if (vus[src]) return vus[src];
    return (vus[src] = new Promise((ok, ko) => {
      const nom = src.split("/").pop(), texte = document.querySelector(`script[type="text/plain"][data-lib="${nom}"]`), s = document.createElement("script");
      if (texte) { s.textContent = texte.textContent; document.head.appendChild(s); ok(); return; }
      s.src = src; s.async = false;
      s.onload = () => ok();
      s.onerror = () => { delete vus[src]; s.remove(); ko(new Error("fichier " + nom + " introuvable")); };
      document.head.appendChild(s);
    }));
  }
  // dans l'ordre (svg2pdf a besoin de jsPDF déjà chargé)
  G.CHARGE = async (quoi) => { for (const src of LOTS[quoi] || []) await un(src); };
  G.CHARGE.LOTS = LOTS;
})(typeof window !== "undefined" ? window : globalThis);
