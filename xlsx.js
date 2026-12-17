/* Lecture / écriture de classeurs Excel (.xlsx) sans bibliothèque externe, hors ligne.
   XLSX.ecrire([{ nom, lignes: [[...]], largeurs: [..], entete: true, gris: [indices de colonnes] }]) → Uint8Array
   XLSX.lire(ArrayBuffer) → Promise<[{ nom, lignes: [[...]] }]>  (lit les fichiers enregistrés par Excel, LibreOffice, Google Sheets)
   XLSX.lireCSV(texte) → [[...]]  (séparateur ; , ou tabulation détecté) */
(function (G) {
  "use strict";
  const enc = new TextEncoder();
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  // zip sans compression (lisible par tous les tableurs)
  function zip(files) {
    const parts = [], cen = []; let off = 0;
    files.forEach(([name, txt]) => {
      const nb = enc.encode(name), data = typeof txt === "string" ? enc.encode(txt) : txt, crc = crc32(data), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nb.length, true);
      parts.push(new Uint8Array(h.buffer), nb, data);
      const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
      cen.push(new Uint8Array(c.buffer), nb); off += 30 + nb.length + data.length;
    });
    const cs = cen.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    const all = parts.concat(cen, [new Uint8Array(e.buffer)]), out = new Uint8Array(all.reduce((a, b) => a + b.length, 0)); let p = 0; all.forEach((b) => { out.set(b, p); p += b.length; }); return out;
  }
  const xe = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  const colL = (i) => { let s = ""; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  // styles : 0 normal, 1 en-tête (gras blanc sur bleu), 2 rubrique (gras sur bleu clair), 3 gris (clé), 4 nombre saisi (fond jaune pâle)
  const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><sz val="9"/><color rgb="FF888888"/><name val="Calibri"/></font></fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2F5597"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFD9E1F2"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF7D6"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="5"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf fontId="2" fillId="3" applyFont="1" applyFill="1"/><xf fontId="3" applyFont="1"/><xf fillId="4" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  function feuille(f) {
    const L = f.lignes, larg = f.largeurs || [];
    let x = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">`;
    if (f.entete) x += `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`;
    if (larg.length) x += "<cols>" + larg.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("") + "</cols>";
    x += "<sheetData>";
    L.forEach((ligne, r) => {
      const rub = f.rubrique && f.rubrique(ligne, r);
      x += `<row r="${r + 1}">`;
      ligne.forEach((v, c) => {
        const st = r === 0 && f.entete ? 1 : rub ? 2 : (f.gris || []).includes(c) ? 3 : (f.saisie || []).includes(c) ? 4 : 0, ref = colL(c) + (r + 1), s = st ? ` s="${st}"` : "";
        if (v === null || v === undefined || v === "") { if (st) x += `<c r="${ref}"${s}/>`; return; }
        if (typeof v === "number" && isFinite(v)) x += `<c r="${ref}"${s}><v>${v}</v></c>`;
        else x += `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${xe(v)}</t></is></c>`;
      });
      x += "</row>";
    });
    x += "</sheetData>";
    if (f.entete && L.length) x += `<autoFilter ref="A1:${colL(L[0].length - 1)}${L.length}"/>`;
    return x + "</worksheet>";
  }
  function ecrire(F) {
    const files = [
      ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${F.map((f, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`],
      ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${F.map((f, i) => `<sheet name="${xe(f.nom.slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets>${F.some((f) => f.entete) ? `<definedNames>${F.map((f, i) => f.entete && f.lignes.length ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${xe(f.nom.slice(0, 31))}'!$A$1:$${colL(f.lignes[0].length - 1)}$${f.lignes.length}</definedName>` : "").join("")}</definedNames>` : ""}</workbook>`],
      ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${F.map((f, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${F.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml", STYLES]
    ].concat(F.map((f, i) => ["xl/worksheets/sheet" + (i + 1) + ".xml", feuille(f)]));
    return zip(files);
  }
  // ---------- lecture ----------
  async function dezip(buf) {
    const u = new Uint8Array(buf), dv = new DataView(u.buffer, u.byteOffset, u.byteLength), out = {};
    let e = -1; for (let i = u.length - 22; i >= Math.max(0, u.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error("ce fichier n'est pas un classeur Excel (.xlsx)");
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
    for (let k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const meth = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
      if (!/\.(xml|rels)$/i.test(name)) continue;
      const d0 = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), data = u.subarray(d0, d0 + cs);
      if (meth === 0) out[name] = new TextDecoder().decode(data);
      else if (meth === 8) { if (!G.DecompressionStream) throw new Error("cet appareil ne sait pas ouvrir les fichiers Excel compressés : enregistre plutôt en CSV"); out[name] = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text(); }
    }
    return out;
  }
  const dex = (s) => s.replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d)).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
  const texteDe = (x) => { let t = ""; x.replace(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g, (m, a) => { t += a; return m; }); return dex(t); };
  const colIdx = (ref) => { const m = /^([A-Z]+)/.exec(ref); let n = 0; for (const ch of m[1]) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
  async function lire(buf) {
    const Z = await dezip(buf), wb = Z["xl/workbook.xml"]; if (!wb) throw new Error("classeur illisible (xl/workbook.xml absent)");
    const ss = []; if (Z["xl/sharedStrings.xml"]) Z["xl/sharedStrings.xml"].replace(/<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>/g, (m, a) => { ss.push(texteDe(a.replace(/<(?:\w+:)?rPh[\s\S]*?<\/(?:\w+:)?rPh>/g, ""))); return m; });
    const rels = {}; (Z["xl/_rels/workbook.xml.rels"] || "").replace(/<Relationship\b[^>]*>/g, (m) => { const id = /Id="([^"]+)"/.exec(m), t = /Target="([^"]+)"/.exec(m); if (id && t) rels[id[1]] = t[1].replace(/^\/?xl\//, "").replace(/^\//, ""); return m; });
    const F = [];
    wb.replace(/<(?:\w+:)?sheet\b[^>]*>/g, (m) => {
      const nom = dex((/name="([^"]*)"/.exec(m) || [])[1] || ""), rid = (/r:id="([^"]+)"/.exec(m) || /\bid="([^"]+)"/.exec(m) || [])[1], cible = rels[rid] || "", xml = Z["xl/" + cible] || Z[cible];
      if (!xml) return m; const lignes = [];
      xml.replace(/<(?:\w+:)?row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g, (mr, ra, rc) => {
        const rn = /\br="(\d+)"/.exec(ra), ri = rn ? +rn[1] - 1 : lignes.length, L = [];
        (rc || "").replace(/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g, (mc, ca, cc) => {
          const r = /\br="([A-Z]+\d+)"/.exec(ca), ci = r ? colIdx(r[1]) : L.length, t = (/\bt="(\w+)"/.exec(ca) || [])[1]; cc = cc || "";
          const v = (/<(?:\w+:)?v>([\s\S]*?)<\/(?:\w+:)?v>/.exec(cc) || [])[1]; let val = "";
          if (t === "s") val = ss[+v] ?? ""; else if (t === "inlineStr") val = texteDe(cc); else if (t === "str" || t === "e") val = v != null ? dex(v) : ""; else if (t === "b") val = v === "1"; else if (v != null && v !== "") val = Number(v);
          L[ci] = val; return mc;
        });
        for (let i = 0; i < L.length; i++) if (L[i] === undefined) L[i] = "";
        lignes[ri] = L; return mr;
      });
      for (let i = 0; i < lignes.length; i++) if (!lignes[i]) lignes[i] = [];
      F.push({ nom, lignes }); return m;
    });
    return F;
  }
  function lireCSV(txt) {
    txt = String(txt).replace(/^﻿/, ""); const l1 = txt.split(/\r?\n/)[0] || "", sep = [";", "\t", ","].map((s) => [s, l1.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
    const L = []; let row = [], cell = "", q = false;
    for (let i = 0; i < txt.length; i++) {
      const ch = txt[i];
      if (q) { if (ch === '"') { if (txt[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true; else if (ch === sep) { row.push(cell); cell = ""; } else if (ch === "\n" || ch === "\r") { if (ch === "\r" && txt[i + 1] === "\n") i++; row.push(cell); L.push(row); row = []; cell = ""; } else cell += ch;
    }
    if (cell !== "" || row.length) { row.push(cell); L.push(row); }
    return L;
  }
  G.XLSX = { ecrire, lire, lireCSV, zip };
})(typeof window !== "undefined" ? window : globalThis);
