/* Vue 3D interactive (canvas) : tourner au doigt / à la souris, zoom (pincer / molette),
   vue éclatée, montage pas à pas. Fonctionne avec les pièces (boîtes) et avec les maillages (impression 3D). */
(function (G) {
  "use strict";
  const COLS = { planche: "#e2c597", bois: "#e2c597", palette: "#d8bd8f", panneau: "#e0c9a2", metal: "#aeb7c0", autre: "#a9c79a", resine: "#8fd0e0", p3d: "#f0a24a" };
  const FACES = [[4, 5, 6, 7], [0, 3, 2, 1], [3, 7, 6, 2], [0, 1, 5, 4], [1, 2, 6, 5], [0, 4, 7, 3]];
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  // boîtes -> triangles {p:[[x,y,z]x3], c:"#..", g: index de pièce, nom}
  function boxTris(boxes) {
    const P = G.PALETTE, out = [];
    boxes.forEach((b, gi) => { if (b.cache && !b.hl) return; const C = P.corners ? P.corners(b) : null; if (!C) return;
      FACES.forEach((f) => { out.push({ p: [C[f[0]], C[f[1]], C[f[2]]], g: gi, nom: b.nom, c: COLS[b.mat] || COLS.planche }); out.push({ p: [C[f[0]], C[f[2]], C[f[3]]], g: gi, nom: b.nom, c: COLS[b.mat] || COLS.planche }); }); });
    return out;
  }

  function open(opts) {
    // opts: { titre, tris, boxes, steps:[[titre,[noms]]], couleur }
    const tris0 = opts.tris || boxTris(opts.boxes || []);
    if (!tris0.length) return;
    const ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;z-index:9999;background:#f7f3ec;display:flex;flex-direction:column;touch-action:none";
    const steps = opts.steps || [];
    ov.innerHTML = `<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:#5a3a1a;color:#fff"><b style="flex:1;font-size:15px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${(opts.titre || "Vue 3D").replace(/</g, "&lt;")}</b><button data-x style="background:#fff;color:#5a3a1a;border:0;border-radius:6px;padding:6px 12px;font-weight:bold">Fermer</button></div>
      <canvas style="flex:1;width:100%;min-height:0;touch-action:none"></canvas>
      <div style="padding:8px 10px;background:#fff;border-top:1px solid #ddd;font-size:14px">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <button data-v="iso" class="btn sec">3/4</button><button data-v="face" class="btn sec">Face</button><button data-v="cote" class="btn sec">Côté</button><button data-v="dessus" class="btn sec">Dessus</button>
          ${opts.boxes || opts.eclate ? `<label style="display:flex;align-items:center;gap:4px">Éclaté <input type="range" data-ec min="0" max="100" value="0" style="width:110px"></label>` : ""}
        </div>
        ${steps.length > 1 ? `<div style="margin-top:6px;display:flex;align-items:center;gap:6px"><button class="btn sec" data-sp>◀</button><input type="range" data-st min="0" max="${steps.length}" value="${steps.length}" style="flex:1"><button class="btn sec" data-sn>▶</button></div><div data-sl class="muted" style="min-height:18px"></div>` : ""}
        <div class="muted" style="font-size:12px">Glisse pour tourner · pince ou molette pour zoomer · touche une pièce pour son nom</div><div data-nm style="min-height:18px;font-weight:bold"></div></div>`;
    document.body.appendChild(ov);
    const cv = ov.querySelector("canvas"), ctx = cv.getContext("2d");
    let yaw = -0.75, pitch = 0.55, zoom = 1, ex = 0, step = steps.length, sel = -1;
    // centre et taille
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; tris0.forEach((t) => t.p.forEach((q) => { for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], q[i]); mx[i] = Math.max(mx[i], q[i]); } }));
    const ctr = mn.map((v, i) => (v + mx[i]) / 2), size = Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) || 1;
    // centres des pièces (éclaté)
    const gc = {}; if (opts.boxes) opts.boxes.forEach((b, i) => { gc[i] = [b.x + b.dx / 2 - ctr[0], b.y + b.dy / 2 - ctr[1], b.z + b.dz / 2 - ctr[2]]; });
    else if (opts.eclate) { const ac = {}; tris0.forEach((t) => { const a = ac[t.g] || (ac[t.g] = [0, 0, 0, 0]); t.p.forEach((q) => { a[0] += q[0]; a[1] += q[1]; a[2] += q[2]; a[3]++; }); }); Object.keys(ac).forEach((g) => { const a = ac[g]; gc[g] = [a[0] / a[3] - ctr[0], a[1] / a[3] - ctr[1], a[2] / a[3] - ctr[2]]; }); }   // maillages : éclaté depuis le centre de chaque pièce
    const stepOf = {}; steps.forEach((s, i) => s[1].forEach((n) => { if (stepOf[n] == null) stepOf[n] = i; }));
    let proj = [];
    function draw() {
      const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), k = Math.min(W, H) / size * 0.8 * zoom;
      const L = [0.35, -0.55, 0.75], ln = Math.hypot(...L);
      const T = (q, g) => { let x = q[0] - ctr[0], y = q[1] - ctr[1], z = q[2] - ctr[2]; if (ex && gc[g]) { x += gc[g][0] * ex; y += gc[g][1] * ex; z += gc[g][2] * ex; }
        const x1 = x * cy - y * sy, y1 = x * sy + y * cy; const y2 = y1 * cp - z * sp, z2 = y1 * sp + z * cp; return [W / 2 + x1 * k, H / 2 - z2 * k, y2]; };
      proj = [];
      tris0.forEach((t, i) => {
        let hl = 0; if (steps.length > 1 && step < steps.length) { const s = stepOf[t.nom]; if (s == null || s > step) return; hl = s === step ? 2 : 1; }
        const a = T(t.p[0], t.g), b = T(t.p[1], t.g), c = T(t.p[2], t.g);
        if (opts.cull && (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) return;   // face tournée vers l'arrière (maillages fermés et bien orientés)
        const u = [t.p[1][0] - t.p[0][0], t.p[1][1] - t.p[0][1], t.p[1][2] - t.p[0][2]], v = [t.p[2][0] - t.p[0][0], t.p[2][1] - t.p[0][1], t.p[2][2] - t.p[0][2]];
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], nl = Math.hypot(...n) || 1;
        const lum = 0.55 + 0.45 * Math.abs((n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / nl / ln);
        proj.push({ a, b, c, d: (a[2] + b[2] + c[2]) / 3, f: t.fond ? (pitch > 0 ? 0 : 2) : 1, lum, col: hl === 1 ? "#e9e4dc" : hl === 2 ? "#f2a33a" : t.g === sel ? "#ffd27a" : t.c, g: t.g, nom: t.nom });
      });
      // « fond » (plateau d'imprimante, sous toutes les pièces) : dessiné en premier vu d'en haut, en dernier vu d'en dessous
      proj.sort((p, q) => p.f - q.f || q.d - p.d);
      proj.forEach((p) => { const [r, g, b] = hex(p.col); ctx.fillStyle = `rgb(${r * p.lum | 0},${g * p.lum | 0},${b * p.lum | 0})`; ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(p.a[0], p.a[1]); ctx.lineTo(p.b[0], p.b[1]); ctx.lineTo(p.c[0], p.c[1]); ctx.closePath(); ctx.fill(); ctx.stroke(); });
      const sl = ov.querySelector("[data-sl]"); if (sl) sl.textContent = step < steps.length ? `Étape ${step + 1} / ${steps.length} : ${steps[step][0]}` : opts.fin || "Meuble complet";
    }
    const VIEWS = { iso: [-0.75, 0.55], face: [0, 0], cote: [-Math.PI / 2, 0], dessus: [0, Math.PI / 2 - 0.001] };
    ov.querySelectorAll("[data-v]").forEach((b) => b.onclick = () => { [yaw, pitch] = VIEWS[b.dataset.v]; draw(); });
    const ec = ov.querySelector("[data-ec]"); if (ec) ec.oninput = () => { ex = ec.value / 100 * 0.8; draw(); };
    const st = ov.querySelector("[data-st]"); if (st) { st.oninput = () => { step = Number(st.value); draw(); }; ov.querySelector("[data-sp]").onclick = () => { st.value = step = Math.max(0, step - 1); draw(); }; ov.querySelector("[data-sn]").onclick = () => { st.value = step = Math.min(steps.length, step + 1); draw(); }; }
    const fermer = () => { window.removeEventListener("resize", draw); ov.remove(); };
    if (G.ovOpen) { G.ovOpen(ov, fermer); ov.querySelector("[data-x]").onclick = () => G.ovClose(ov); } else ov.querySelector("[data-x]").onclick = fermer;
    // gestes
    const pts = new Map(); let last = null, pinch = null, moved = 0;
    cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (pts.size === 2) { const [p, q] = [...pts.values()]; pinch = { d: Math.hypot(p[0] - q[0], p[1] - q[1]), z: zoom }; } last = [e.clientX, e.clientY]; });
    cv.addEventListener("pointermove", (e) => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2 && pinch) { const [p, q] = [...pts.values()]; zoom = Math.max(0.3, Math.min(6, pinch.z * Math.hypot(p[0] - q[0], p[1] - q[1]) / pinch.d)); draw(); return; }
      if (last) { const dx = e.clientX - last[0], dy = e.clientY - last[1]; moved += Math.abs(dx) + Math.abs(dy); yaw -= dx * 0.01; pitch = Math.max(-1.5, Math.min(1.5, pitch + dy * 0.01)); last = [e.clientX, e.clientY]; draw(); } });
    const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { if (moved < 6) pick(e); last = null; } else last = [...pts.values()][0]; };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", (e) => { e.preventDefault(); zoom = Math.max(0.3, Math.min(6, zoom * (e.deltaY < 0 ? 1.1 : 0.9))); draw(); }, { passive: false });
    function pick(e) { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const ins = (p) => { const s = (a, b) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); const d1 = s(p.a, p.b), d2 = s(p.b, p.c), d3 = s(p.c, p.a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
      for (let i = proj.length - 1; i >= 0; i--) if (ins(proj[i])) { sel = proj[i].g; ov.querySelector("[data-nm]").textContent = proj[i].nom || ""; draw(); return; } sel = -1; ov.querySelector("[data-nm]").textContent = ""; draw(); }
    window.addEventListener("resize", draw); requestAnimationFrame(draw);
    return ov;
  }
  G.VIEW3D = { open, boxTris };
})(window);
