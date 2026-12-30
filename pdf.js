/* Export PDF d'une fiche : parcourt le contenu affiché (titres, textes, tableaux, dessins SVG)
   et le met en page en A4. Les blocs marqués data-mm sont imprimés à l'échelle 1 (patrons). */
(function (G) {
  "use strict";
  const A4 = { w: 210, h: 297 }, M = 12;
  const clean = (t) => String(t || "").replace(/\s+/g, " ").replace(/[≈]/g, "env. ").replace(/≤/g, "<=").replace(/≥/g, ">=").replace(/[→⇒]/g, "->").replace(/[−–]/g, "-").replace(/[✔✓]/g, "v").replace(/[✕✖]/g, "x").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}️]/gu, "").replace(/[^\x00-\xFF€œŒ’‘“”…—•]/g, "").trim();

  // jsPDF et svg2pdf sont chargés au premier PDF (charge.js, 9.50)
  const pret = () => (G.CHARGE ? G.CHARGE("pdf") : Promise.resolve());
  async function make(title, root, opts) {
    opts = opts || {}; await pret();
    const { jsPDF } = G.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    let y = M, pageW = A4.w, pageH = A4.h;
    const W = () => pageW - 2 * M;
    const need = (h) => { if (y + h > pageH - M) { doc.addPage("a4", "portrait"); pageW = A4.w; pageH = A4.h; y = M; footer(); } };
    let pno = 1;
    function footer() { doc.setFontSize(7); doc.setTextColor(140); doc.text(clean(`Atelier Créateur — ${title} — p. ${pno++}`), M, A4.h - 5); doc.setTextColor(0); }
    footer();
    const text = (t, size, style, color, indent) => {
      t = clean(t); if (!t) return;
      doc.setFont("helvetica", style || "normal"); doc.setFontSize(size); doc.setTextColor(...(color || [0, 0, 0]));
      const lines = doc.splitTextToSize(t, W() - (indent || 0)), lh = size * 0.42;
      lines.forEach((l) => { need(lh); doc.text(l, M + (indent || 0), y + lh * 0.8); y += lh; });
      doc.setTextColor(0);
    };
    const box = (t, fill, bar) => {
      t = clean(t); if (!t) return;
      doc.setFontSize(9); const lines = doc.splitTextToSize(t, W() - 6), h = lines.length * 3.8 + 3;
      need(h + 2); doc.setFillColor(...fill); doc.rect(M, y, W(), h, "F"); doc.setFillColor(...bar); doc.rect(M, y, 1.2, h, "F");
      doc.setFont("helvetica", "normal"); lines.forEach((l, i) => doc.text(l, M + 4, y + 4.2 + i * 3.8)); y += h + 2;
    };
    async function svgAt(svgEl, x, yy, w, h) {
      const host = document.createElement("div"); host.style.cssText = "position:absolute;left:-10000px;top:0;width:800px";
      const c = svgEl.cloneNode(true); c.querySelectorAll("[filter]").forEach((n) => n.removeAttribute("filter")); host.appendChild(c); document.body.appendChild(host);
      try { await doc.svg(c, { x, y: yy, width: w, height: h }); } catch (e) { /* dessin ignoré */ }
      host.remove();
    }
    function vb(svg) { const v = (svg.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number); if (v.length === 4 && v[2] > 0) return { w: v[2], h: v[3] }; const r = svg.getBoundingClientRect(); return { w: r.width || 400, h: r.height || 300 }; }
    async function svgBlock(svg, maxW) {
      const d = vb(svg), w = Math.min(maxW || W(), W()), h = w * d.h / d.w;
      const hh = Math.min(h, pageH - 2 * M - 10), ww = hh * d.w / d.h;
      need(hh + 2); await svgAt(svg, M + (W() - ww) / 2, y, ww, hh); y += hh + 3;
    }
    // patron à l'échelle 1 : page paysage, découpé en morceaux si plus long que la page
    async function patron(svg) {
      const d = vb(svg), wmm = d.w, hmm = d.h, uw = A4.h - 2 * M - 6, n = Math.ceil(wmm / uw);
      for (let i = 0; i < n; i++) {
        doc.addPage("a4", "landscape"); pageW = A4.h; pageH = A4.w; y = M; footer();
        text(`Patron à l'échelle 1 (imprimer à 100 %, sans « ajuster à la page »)${n > 1 ? ` — morceau ${i + 1}/${n}, à abouter au repère` : ""}`, 9, "bold");
        const x0 = M - i * uw, top = y + 2;
        doc.saveGraphicsState(); doc.rect(M, top - 1, uw + 0.01, hmm + 2, null); doc.clip(); doc.discardPath();
        await svgAt(svg, x0, top, wmm, hmm);
        doc.restoreGraphicsState();
        if (n > 1) { doc.setDrawColor(200, 0, 0); doc.setLineDashPattern([2, 1], 0); if (i < n - 1) doc.line(M + uw, top, M + uw, top + hmm); if (i > 0) doc.line(M, top, M, top + hmm); doc.setLineDashPattern([], 0); doc.setDrawColor(0); }
        y = top + hmm + 4;
      }
      doc.addPage("a4", "portrait"); pageW = A4.w; pageH = A4.h; y = M; footer();
    }
    function table(tb) {
      const rows = [...tb.querySelectorAll("tr")].map((tr) => [...tr.children].map((c) => clean(c.textContent))), head = tb.querySelector("th") ? rows.shift() : null;
      const nc = Math.max(...(head ? [head] : []).concat(rows).map((r) => r.length)); if (!nc) return;
      const lens = new Array(nc).fill(4); (head ? [head] : []).concat(rows).forEach((r) => r.forEach((c, i) => { lens[i] = Math.max(lens[i], Math.min(40, c.length)); }));
      const tot = lens.reduce((a, b) => a + b, 0), cw = lens.map((l) => W() * l / tot);
      const drawRow = (r, bold, fill) => {
        doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(8);
        const cells = r.map((c, i) => doc.splitTextToSize(c || "", cw[i] - 2)), h = Math.max(...cells.map((c) => c.length)) * 3.4 + 2;
        need(h); if (fill) { doc.setFillColor(...fill); doc.rect(M, y, W(), h, "F"); }
        let x = M; cells.forEach((c, i) => { c.forEach((l, j) => doc.text(l, x + 1, y + 3.4 + j * 3.4)); x += cw[i]; });
        doc.setDrawColor(220); doc.line(M, y + h, M + W(), y + h); doc.setDrawColor(0); y += h;
      };
      if (head) drawRow(head, true, [233, 220, 200]);
      rows.forEach((r) => drawRow(r, false));
      y += 3;
    }
    async function grid(el, cols) {
      const figs = [...el.children].filter((c) => c.querySelector("svg"));
      const gw = (W() - (cols - 1) * 4) / cols;
      for (let i = 0; i < figs.length; i += cols) {
        const row = figs.slice(i, i + cols); let hmax = 0;
        const dims = row.map((f) => { const s = f.querySelector("svg"), d = vb(s); const h = gw * d.h / d.w; hmax = Math.max(hmax, h); return { s, h }; });
        const cap = row.map((f) => { const c = f.querySelector("figcaption"); return c ? doc.splitTextToSize(clean(c.textContent), gw) : []; });
        const ch = Math.max(0, ...cap.map((c) => c.length)) * 3.3;
        need(hmax + ch + 4);
        for (let j = 0; j < row.length; j++) { await svgAt(dims[j].s, M + j * (gw + 4), y, gw, dims[j].h); doc.setFontSize(7.5); doc.setFont("helvetica", "normal"); cap[j].forEach((l, k) => doc.text(l, M + j * (gw + 4), y + hmax + 3 + k * 3.3)); }
        y += hmax + ch + 5;
      }
    }
    async function walk(node) {
      for (const el of [...node.children]) {
        const tag = el.tagName.toLowerCase(), cl = el.classList;
        if (["button", "input", "select", "textarea", "script", "style"].includes(tag) || cl.contains("btns") || cl.contains("back") || cl.contains("noprint")) continue;
        if (el.dataset && el.dataset.mm) { const s = el.querySelector("svg"); if (s) await patron(s); continue; }
        if (tag === "h1" || tag === "h2") { need(12); text(el.textContent, 16, "bold", [90, 58, 26]); y += 1; continue; }
        if (tag === "h3") { need(14); y += 2; text(el.textContent, 12.5, "bold", [90, 58, 26]); y += 1; continue; }
        if (tag === "h4") { need(10); text(el.textContent, 10.5, "bold", [90, 58, 26]); continue; }
        if (tag === "table") { table(el); continue; }
        if (tag === "img") { const src = el.getAttribute("src") || ""; if (/^data:image\/(jpeg|png)/.test(src)) { const iw = el.naturalWidth || 4, ih = el.naturalHeight || 3, w = Math.min(W(), Number(el.dataset.w) || W() / 2), h = w * ih / iw; need(h + 2); try { doc.addImage(src, /png/.test(src) ? "PNG" : "JPEG", M, y, w, h); } catch (e) { /* image ignorée */ } y += h + 2; } continue; }
        if (tag === "svg") { await svgBlock(el); continue; }
        if (tag === "ol" || tag === "ul") { [...el.children].forEach((li, i) => text((tag === "ol" ? (i + 1) + ". " : "• ") + li.textContent, 9.5, "normal", null, 2)); y += 2; continue; }
        if (cl.contains("warn")) { box(el.textContent, [253, 236, 234], [192, 57, 43]); continue; }
        if (cl.contains("lim")) { box(el.textContent, [255, 244, 224], [224, 142, 11]); continue; }
        if (cl.contains("note")) { box(el.textContent, [246, 239, 227], [201, 169, 120]); continue; }
        if (cl.contains("kpi")) { text([...el.children].map((d) => d.textContent.replace(/\s+/g, " ").trim()).join("   |   "), 10, "bold"); y += 1; continue; }
        if (cl.contains("mgrid") || cl.contains("vgrid") || cl.contains("pgrid")) { await grid(el, cl.contains("pgrid") ? 3 : 2); continue; }
        if (cl.contains("views2")) { await grid({ children: [...el.querySelectorAll("svg")].map((s) => ({ querySelector: (q) => (q === "svg" ? s : null) })) }, 2); continue; }
        if (tag === "figure") { await svgBlock(el.querySelector("svg")); const c = el.querySelector("figcaption"); if (c) text(c.textContent, 8.5); continue; }
        if (tag === "p" || tag === "span" || tag === "label" || tag === "b") { if (el.querySelector("svg")) { await walk(el); continue; } text(el.textContent, cl.contains("muted") ? 8.5 : 9.5, cl.contains("lead") ? "italic" : "normal", cl.contains("muted") ? [110, 110, 110] : null); y += 1; continue; }
        if (el.children.length) await walk(el); else text(el.textContent, 9.5);
      }
    }
    text(title, 18, "bold", [90, 58, 26]); y += 2;
    await walk(root);
    return doc;
  }

  async function exportPDF(title, root, msg) {
    if (msg) msg.innerHTML = `<span class="spin"></span>Création du PDF…`;
    try { await pret(); } catch (e) { if (msg) msg.textContent = "Module PDF indisponible (" + e.message + ")."; return; }
    if (!G.jspdf || !G.svg2pdf && !(G.jspdf.jsPDF && G.jspdf.jsPDF.API.svg)) { if (msg) msg.textContent = "Module PDF indisponible."; return; }
    const doc = await make(title, root);
    const name = (title || "fiche").replace(/[^\wÀ-ÿ -]/g, "").trim().replace(/\s+/g, "_") + ".pdf";
    const Cap = G.Capacitor, FS = Cap && Cap.Plugins && Cap.Plugins.Filesystem, SH = Cap && Cap.Plugins && Cap.Plugins.Share;
    try {
      if (FS && SH && Cap.isNativePlatform && Cap.isNativePlatform()) {
        await G.SAVEFILE.natif(name, doc.output("datauristring").split(",")[1], null, msg);
        return;
      }
      if (G.SAVEFILE && G.SAVEFILE.web) await G.SAVEFILE.web(name, doc.output("blob"), msg); else { doc.save(name); if (msg) msg.textContent = "PDF téléchargé."; }
    } catch (e) { if (msg) msg.textContent = "PDF annulé ou impossible : " + (e.message || e); }
  }
  // gabarit 1:1 découpé en pages A4 à assembler (repères de collage, règle de contrôle)
  async function tuiles(svg, title, msg) {
    try { await pret(); } catch (e) { if (msg) msg.textContent = "Module PDF indisponible (" + e.message + ")."; return; }
    if (!G.jspdf) { if (msg) msg.textContent = "Module PDF indisponible."; return; }
    const m = svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/); if (!m) return;
    const vx = +m[1], vy = +m[2], W = +m[3], H = +m[4], pw = 180, ph = 255, ov = 10, nx = Math.max(1, Math.ceil((W - ov) / (pw - ov))), ny = Math.max(1, Math.ceil((H - ov) / (ph - ov)));
    if (msg) msg.innerHTML = `<span class="spin"></span>Gabarit 1:1 : ${nx * ny} page(s) A4…`;
    const doc = new G.jspdf.jsPDF({ unit: "mm", format: "a4" });
    doc.setFontSize(16); doc.text(String(title || "Gabarit").slice(0, 60), 15, 20); doc.setFontSize(11);
    doc.text([`Gabarit à l'échelle 1 : ${Math.round(W)} × ${Math.round(H)} mm, ${nx * ny} page(s) A4 (${nx} colonne(s) × ${ny} ligne(s)).`, "Imprimer à 100 % (« taille réelle », PAS « ajuster à la page »), vérifier la règle de 100 mm,", `puis superposer les pages sur la bande de recouvrement de ${ov} mm et scotcher.`], 15, 30);
    const k = Math.min(170 / W, 180 / H); doc.setDrawColor(120); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = 20 + i * (pw - ov) * k, y = 60 + j * (ph - ov) * k; doc.rect(x, y, pw * k, ph * k); doc.text(String(j * nx + i + 2), x + 2, y + 6); }
    const host = document.createElement("div"); host.style.cssText = "position:absolute;left:-9999px;top:0"; document.body.appendChild(host);
    try {
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        doc.addPage(); const x0 = vx + i * (pw - ov), y0 = vy + j * (ph - ov);
        host.innerHTML = svg.replace(/viewBox="[^"]+"/, `viewBox="${x0} ${y0} ${pw} ${ph}"`).replace(/width="[^"]+" height="[^"]+"/, `width="${pw}mm" height="${ph}mm"`);
        const el = host.querySelector("svg"); el.setAttribute("preserveAspectRatio", "xMinYMin meet");
        doc.saveGraphicsState(); doc.rect(15, 20, pw, ph, null); doc.clip(); doc.discardPath();
        try { await doc.svg(el, { x: 15, y: 20, width: pw, height: ph }); } catch (e) { /* ignoré */ }
        doc.restoreGraphicsState();
        doc.setDrawColor(160); doc.setLineDashPattern([2, 2], 0); doc.rect(15, 20, pw, ph); if (i > 0) doc.line(15 + ov, 20, 15 + ov, 20 + ph); if (j > 0) doc.line(15, 20 + ov, 15 + pw, 20 + ov); doc.setLineDashPattern([], 0);
        doc.setFontSize(9); doc.text(`Page ${j * nx + i + 2} — colonne ${i + 1}/${nx}, ligne ${j + 1}/${ny}${i > 0 ? " · coller sur la page de gauche (bande pointillée)" : ""}${j > 0 ? " · sur celle du dessus" : ""}`, 15, 15);
        doc.setDrawColor(0); doc.line(15, 285, 115, 285); doc.line(15, 283, 15, 287); doc.line(115, 283, 115, 287); doc.text("100 mm (contrôle d'échelle)", 120, 286);
      }
    } finally { host.remove(); }
    await saveDoc(doc, (title || "gabarit").replace(/[^\wÀ-ÿ -]/g, "").trim().replace(/\s+/g, "_") + "_gabarit_A4.pdf", msg);
  }
  async function saveDoc(doc, name, msg) {
    const Cap = G.Capacitor, FS = Cap && Cap.Plugins && Cap.Plugins.Filesystem, SH = Cap && Cap.Plugins && Cap.Plugins.Share;
    try {
      if (FS && SH && Cap.isNativePlatform && Cap.isNativePlatform()) { await G.SAVEFILE.natif(name, doc.output("datauristring").split(",")[1], null, msg); return; }
      if (G.SAVEFILE && G.SAVEFILE.web) await G.SAVEFILE.web(name, doc.output("blob"), msg); else { doc.save(name); if (msg) msg.textContent = "PDF téléchargé."; }
    } catch (e) { if (msg) msg.textContent = "PDF annulé ou impossible : " + (e.message || e); }
  }
  G.PDFX = { make, exportPDF, tuiles };
})(window);
