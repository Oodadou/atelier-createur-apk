/* Transfert entre appareils sans compte ni Internet : une suite de QR codes affichée sur un écran,
   scannée par la caméra de l'autre appareil. Les données sont compressées puis découpées en morceaux. */
(function (G) {
  "use strict";
  const D = document, TAILLE = 450, PREFIXE = "AC3";
  const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const deb64 = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  async function flux(u8, Classe, mode) { const s = new Blob([u8]).stream().pipeThrough(new Classe(mode)); return new Uint8Array(await new Response(s).arrayBuffer()); }
  async function compresse(txt) { const u = new TextEncoder().encode(txt); if (G.CompressionStream) { try { return "z" + b64(await flux(u, CompressionStream, "deflate-raw")); } catch (e) { /* plus bas */ } } return "t" + b64(u); }
  async function decompresse(s) { const u = deb64(s.slice(1)); if (s[0] === "z") return new TextDecoder().decode(await flux(u, DecompressionStream, "deflate-raw")); return new TextDecoder().decode(u); }
  // « AC3|id|i|n|morceau »
  async function decoupe(obj) { const z = await compresse(JSON.stringify(obj)), n = Math.ceil(z.length / TAILLE), id = Math.random().toString(36).slice(2, 7); const L = []; for (let i = 0; i < n; i++) L.push(`${PREFIXE}|${id}|${i + 1}|${n}|${z.slice(i * TAILLE, (i + 1) * TAILLE)}`); return L; }
  function lecteur() { const parts = {}; let id = null, n = 0;
    return { ajoute(t) { const m = /^AC3\|(\w+)\|(\d+)\|(\d+)\|(.*)$/s.exec(t || ""); if (!m) return "autre"; if (id && m[1] !== id) return "autre-envoi"; id = m[1]; n = +m[3]; const neuf = !parts[m[2]]; parts[m[2]] = m[4]; return neuf ? "neuf" : "deja"; },
      etat() { return { recus: Object.keys(parts).length, total: n, manquants: n ? Array.from({ length: n }, (_, i) => i + 1).filter((i) => !parts[i]) : [] }; },
      async fin() { if (!n || Object.keys(parts).length < n) return null; let z = ""; for (let i = 1; i <= n; i++) z += parts[i]; return JSON.parse(await decompresse(z)); } }; }
  function svgQR(txt) { const q = G.qrcode(0, "L"); q.addData(txt, "Byte"); q.make(); return q.createSvgTag({ cellSize: 6, margin: 4, scalable: true }); }

  function panneau(contenu, deja) { const ov = D.createElement("div"); ov.setAttribute("data-ov", "1"); ov.style.cssText = "position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:10px";
    ov.innerHTML = `<div style="background:#fffdf8;max-width:560px;width:100%;max-height:96vh;overflow:auto;border-radius:12px;padding:14px">${contenu}</div>`; D.body.appendChild(ov); if (!deja && G.navPush) G.navPush(); return ov; }

  // ---------- envoyer ----------
  async function envoyer(obj, fermer, deja) {
    const L = await decoupe(obj); let i = 0, auto = true, tm = null;
    const ov = panneau(`<h3 style="margin-top:0">Envoyer par QR codes</h3><p class="muted" style="margin:4px 0">Sur l'autre appareil : menu ☰ › Sauvegarder / transférer › QR codes › <b>Recevoir</b>, puis viser cet écran. Les ${L.length} QR codes défilent tout seuls ; laisser défiler jusqu'à ce que l'autre appareil affiche « complet ».</p>
      <div id="trQR" style="max-width:420px;margin:8px auto;background:#fff"></div><p style="text-align:center;font-size:18px;margin:4px 0"><b id="trN"></b></p>
      <div class="btns" style="justify-content:center"><button class="btn sec" id="trPrev">◀</button><button class="btn sec" id="trAuto">Pause</button><button class="btn sec" id="trNext">▶</button><button class="btn" id="trFin">Fermer</button></div>
      ${obj.photosRetirees ? `<p class="muted">${obj.photosRetirees} photo(s) de projet ne passent pas par les QR codes : pour elles, utiliser « Sauvegarder tout » (fichier).</p>` : ""}${L.length > 40 ? `<p class="muted">Beaucoup de données : le fichier de sauvegarde (Mail, Drive, câble) sera plus rapide.</p>` : ""}`, deja);
    const show = () => { ov.querySelector("#trQR").innerHTML = svgQR(L[i]); ov.querySelector("#trN").textContent = (i + 1) + " / " + L.length; };
    const go = (d) => { i = (i + d + L.length) % L.length; show(); };
    const tick = () => { clearTimeout(tm); if (auto && L.length > 1) tm = setTimeout(() => { go(1); tick(); }, 900); };
    const close = () => { clearTimeout(tm); ov.remove(); if (fermer) fermer(); };
    ov._close = () => { clearTimeout(tm); ov.remove(); };
    ov.querySelector("#trPrev").onclick = () => { go(-1); tick(); }; ov.querySelector("#trNext").onclick = () => { go(1); tick(); };
    ov.querySelector("#trAuto").onclick = (e) => { auto = !auto; e.target.textContent = auto ? "Pause" : "Défiler"; tick(); };
    ov.querySelector("#trFin").onclick = () => { ov._close = () => {}; close(); if (G.navPop) G.navPop(); };
    show(); tick(); return L.length;
  }

  // ---------- recevoir ----------
  async function recevoir(surFin, deja) {
    const ov = panneau(`<h3 style="margin-top:0">Recevoir par QR codes</h3><p class="muted" style="margin:4px 0">Viser l'écran de l'autre appareil (menu ☰ › Sauvegarder / transférer › QR codes › Envoyer), à 20–40 cm, sans reflet.</p>
      <video id="trV" playsinline muted style="width:100%;max-height:52vh;background:#000;border-radius:8px"></video><p id="trE" style="font-size:17px;margin:6px 0">Ouverture de la caméra…</p><div id="trG" style="display:flex;flex-wrap:wrap;gap:3px"></div>
      <div class="btns"><button class="btn sec" id="trStop">Annuler</button></div>`, deja);
    const v = ov.querySelector("#trV"), E = ov.querySelector("#trE"), Gr = ov.querySelector("#trG"), R = lecteur(); let flux = null, fini = false, raf = 0;
    const stop = () => { fini = true; cancelAnimationFrame(raf); if (flux) flux.getTracks().forEach((t) => t.stop()); };
    ov._close = () => { stop(); ov.remove(); };
    ov.querySelector("#trStop").onclick = () => { ov._close = () => {}; stop(); ov.remove(); if (G.navPop) G.navPop(); };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { E.innerHTML = "Caméra indisponible ici. Utiliser le fichier de sauvegarde (Sauvegarder tout / Restaurer)."; return; }
    try { flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } }, audio: false }); }
    catch (e) { E.innerHTML = "Accès à la caméra refusé ou impossible (" + (e.name || e) + "). Autoriser la caméra pour l'appli, ou utiliser le fichier de sauvegarde."; return; }
    v.srcObject = flux; try { await v.play(); } catch (e) { /* lecture auto */ }
    let det = G.BarcodeDetector ? (() => { try { return new BarcodeDetector({ formats: ["qr_code"] }); } catch (e) { return null; } })() : null;
    if (G.CHARGE) G.CHARGE("qr").catch(() => { /* sans jsQR : lecteur du téléphone (BarcodeDetector) seulement */ });   // lecteur de QR chargé au premier scan (9.50)
    const cv = D.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true });
    const majG = () => { const s = R.etat(); E.innerHTML = s.total ? `Reçus : <b>${s.recus} / ${s.total}</b>` : "En attente du premier QR code…"; Gr.innerHTML = s.total ? Array.from({ length: s.total }, (_, i) => `<span style="width:16px;height:16px;border-radius:3px;background:${s.manquants.includes(i + 1) ? "#ddd" : "#2b8a3e"}"></span>`).join("") : ""; };
    let occupe = false, dern = 0;
    const boucle = async (t) => { if (fini) return; raf = requestAnimationFrame(boucle); if (occupe || t - dern < 120 || v.readyState < 2) return; occupe = true; dern = t;
      try { let txt = null;
        if (det) { try { const r = await det.detect(v); if (r && r[0]) txt = r[0].rawValue; } catch (e) { det = null; } }
        if (!txt && !det && G.jsQR) { const w = Math.min(960, v.videoWidth), h = Math.round(v.videoHeight * w / v.videoWidth); cv.width = w; cv.height = h; cx.drawImage(v, 0, 0, w, h); const r = G.jsQR(cx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "dontInvert" }); if (r) txt = r.data; }
        if (txt) { const k = R.ajoute(txt); if (k === "neuf") { majG(); if (navigator.vibrate) navigator.vibrate(30); }
          if (k === "autre") E.innerHTML = "Ce QR code ne vient pas d'Atelier Créateur.";
          const s = R.etat(); if (s.total && !s.manquants.length) { stop(); E.innerHTML = "<b>Complet ✔</b> décodage…"; const o = await R.fin(); ov._close = () => {}; ov.remove(); if (G.navPop) G.navPop(); surFin(o); return; } }
      } catch (e) { E.textContent = "Erreur de lecture : " + (e.message || e); }
      occupe = false; };
    majG(); raf = requestAnimationFrame(boucle);
  }
  G.TRANSFERT = { envoyer, recevoir, decoupe, lecteur, svgQR };
})(window);
