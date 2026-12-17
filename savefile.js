/* Enregistrement des fichiers sur le téléphone : au choix, dans Documents/AtelierCreateur ou partage. */
(function (G) {
  "use strict";
  const isNative = () => { const C = G.Capacitor; return !!(C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.Filesystem); };
  function choix(name) { return new Promise((res) => { const ov = document.createElement("div"); ov.setAttribute("data-ov", "1"); ov.style.cssText = "position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end";
    ov.innerHTML = `<div style="background:#fffdf8;width:100%;padding:16px 16px 28px;border-radius:14px 14px 0 0;font-size:16px"><b style="display:block;margin-bottom:10px;word-break:break-all">${String(name).replace(/</g, "&lt;")}</b><button class="btn" data-c="save" style="width:100%;margin:4px 0">Enregistrer sur le téléphone (Documents › AtelierCreateur)</button><button class="btn sec" data-c="share" style="width:100%;margin:4px 0">Partager / ouvrir avec…</button><button class="btn sec" data-c="" style="width:100%;margin:4px 0">Annuler</button></div>`;
    ov._close = () => { ov.remove(); res(""); }; document.body.appendChild(ov); if (G.navPush) G.navPush();
    ov.querySelectorAll("[data-c]").forEach((b) => b.onclick = () => { ov._close = () => {}; ov.remove(); if (G.navPop) G.navPop(); res(b.dataset.c); }); ov.onclick = (e) => { if (e.target === ov) { ov._close = () => {}; ov.remove(); if (G.navPop) G.navPop(); res(""); } }; }); }
  // data : chaîne texte (enc "utf8") ou base64 (enc null)
  async function natif(name, data, enc, msg) {
    const C = G.Capacitor, FS = C.Plugins.Filesystem, SH = C.Plugins.Share, c = await choix(name); if (!c) { if (msg) msg.textContent = ""; return; }
    if (c === "save") { try { try { await FS.requestPermissions(); } catch (e) { /* pas nécessaire sur Android récent */ }
        let nom = name; for (let i = 1; i < 50; i++) { try { await FS.stat({ path: "AtelierCreateur/" + nom, directory: "DOCUMENTS" }); nom = name.replace(/(\.[^.]+)$/, `_${i + 1}$1`); } catch (e) { break; } }
        await FS.writeFile(Object.assign({ path: "AtelierCreateur/" + nom, data, directory: "DOCUMENTS", recursive: true }, enc ? { encoding: enc } : {}));
        if (msg) msg.textContent = `Enregistré : Documents › AtelierCreateur › ${nom} (ouvre-le avec « Mes fichiers »).`; return; }
      catch (e) { if (msg) msg.textContent = "Enregistrement impossible ici (" + (e.message || e) + ") : partage-le vers « Enregistrer dans Fichiers » ou Drive."; } }
    await FS.writeFile(Object.assign({ path: name, data, directory: "CACHE" }, enc ? { encoding: enc } : {})); const { uri } = await FS.getUri({ path: name, directory: "CACHE" }); await SH.share({ title: name, url: uri, dialogTitle: "Partager ou ouvrir" }); if (msg) msg.textContent = "Fichier prêt.";
  }

  // ---------- navigateur (PC, iPhone, iPad) ----------
  const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function telecharge(blob, name) { const a = document.createElement("a"), u = URL.createObjectURL(blob); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
  // iPhone : la feuille de partage (« Enregistrer dans Fichiers », Mail, AirDrop…) doit s'ouvrir sur un appui direct → petit panneau avec un bouton
  function web(name, blob, msg) {
    let file = null; try { file = new File([blob], name, { type: blob.type || "application/octet-stream" }); } catch (e) { /* vieux navigateur */ }
    const peutPartager = file && navigator.canShare && navigator.share && (() => { try { return navigator.canShare({ files: [file] }); } catch (e) { return false; } })();
    if (!isIOS() || !peutPartager) { telecharge(blob, name); if (msg) msg.textContent = isIOS() ? "Fichier prêt : Safari › icône ⬇ (Téléchargements) pour l'ouvrir ou l'enregistrer." : "Fichier téléchargé."; return Promise.resolve(); }
    return new Promise((res) => {
      const ov = document.createElement("div"); ov.setAttribute("data-ov", "1"); ov.style.cssText = "position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end";
      ov.innerHTML = `<div style="background:#fffdf8;width:100%;padding:16px 16px calc(24px + env(safe-area-inset-bottom));border-radius:14px 14px 0 0;font-size:16px"><b style="display:block;margin-bottom:6px;word-break:break-all">${String(name).replace(/</g, "&lt;")}</b><p class="muted" style="margin:0 0 10px">Fichier prêt. Choisis « Enregistrer dans Fichiers », Mail, AirDrop…</p><button class="btn" data-c="share" style="width:100%;margin:4px 0">Enregistrer / partager</button><button class="btn sec" data-c="dl" style="width:100%;margin:4px 0">Ouvrir dans Safari</button><button class="btn sec" data-c="" style="width:100%;margin:4px 0">Annuler</button></div>`;
      const fin = () => { ov.remove(); if (G.navPop) G.navPop(); res(); };
      ov._close = () => { ov.remove(); res(); };
      document.body.appendChild(ov); if (G.navPush) G.navPush();
      ov.querySelectorAll("[data-c]").forEach((b) => b.onclick = async () => { const c = b.dataset.c; ov._close = () => {}; fin();
        if (c === "share") { try { await navigator.share({ files: [file], title: name }); if (msg) msg.textContent = "Fichier envoyé."; } catch (e) { if (e && e.name !== "AbortError") { telecharge(blob, name); if (msg) msg.textContent = "Partage impossible : fichier ouvert dans Safari (icône ⬇)."; } } }
        else if (c === "dl") { telecharge(blob, name); if (msg) msg.textContent = "Fichier dans les téléchargements de Safari (icône ⬇)."; }
        else if (msg) msg.textContent = ""; });
    });
  }
  G.SAVEFILE = { isNative, natif, web, isIOS };
})(window);
