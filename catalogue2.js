/* Catalogue étendu : familles paramétriques (caissons, tables, étagères, boîtes, cadres, planches murales)
   + structures de jardin, enfants, animaux, atelier, jeux. */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN, box = C.lib.box, { pCharge, portee, appuis, K, legs4, cadre, pBois, pPan, pStruct, pPlat, pAj, DIM, NB, BOIS_INT, BOIS_EXT, BOIS_ALL, note, lattes, R } = C.lib;
  const LAB = { L: "Largeur", H: "Hauteur", P: "Profondeur", l: "Largeur", n: "Tablettes", sep: "Séparations verticales", tir: "Tiroirs", por: "Portes", hs: "Hauteur des pieds / socle", nb: "Nombre", nc: "Cloisons" };
  const COUNT = ["n", "sep", "tir", "por", "nb", "nc"];
  function mkParams(cfg, extra) {
    const out = [];
    Object.keys(cfg.p).forEach((k) => {
      const [mi, ma, de] = cfg.p[k], lab = (cfg.lab && cfg.lab[k]) || LAB[k] || k;
      out.push(COUNT.includes(k) ? NB(k, lab, mi, ma, de) : DIM(k, lab, mi, ma, de, cfg.snap && cfg.snap[k] ? { snap: cfg.snap[k] } : cfg.long && cfg.long.includes(k) ? { long: true } : undefined));
    });
    return out.concat(extra || []);
  }
  const V = (p, cfg, k) => (p[k] != null ? p[k] : cfg.fix && cfg.fix[k] != null ? cfg.fix[k] : 0);
  function add(id, def) { if (!GEN[id]) GEN[id] = def; }
  // façade côté visible dans la vue 3D (miroir sur la profondeur)
  const mirror = (bx, P) => bx.map((b) => Object.assign(b, { y: P - b.y - b.dy }));
  ["table_chevet", "bibliotheque", "meuble_tv"].forEach((id) => { const g = GEN[id]; if (g && !g._m) { const o = g.build; g.build = (p) => mirror(o(p), p.P); g._m = 1; } });

  // =============== 1. CAISSONS (meubles fermés) ===============
  function caisson(cfg) {
    const f = cfg.fix || {};
    return {
      titre: cfg.titre, cat: cfg.cat, mots: cfg.mots, resume: cfg.resume, ext: !!cfg.ext,
      params: mkParams(cfg, [pPan(cfg.pan || "CP18"), pBois(cfg.ext ? "douglas" : "pin", cfg.ext ? BOIS_EXT : BOIS_INT)].concat(f.plateau ? [pPlat("lc")] : []).concat([pAj()]).concat(cfg.p.n ? [pCharge(cfg.charge)] : [])),
      build(p) {
        const k = K(p), e = k.pe, L = p.L, P = p.P, H = p.H, hs = V(p, cfg, "hs"), socle = f.socle || "pieds";
        const sep = V(p, cfg, "sep"), tir = V(p, cfg, "tir"), por = V(p, cfg, "por"), n = V(p, cfg, "n");
        const z0 = socle === "pieds" || socle === "plinthe" ? hs : 0;
        if (socle === "pieds" && hs > 0) { const xs = [30, L - 75].concat(L > 1100 ? [R(L / 2 - 22)] : []); xs.forEach((x) => { k.ta("Pied", x, 30, 0, 45, 45, hs); k.ta("Pied", x, P - 75, 0, 45, 45, hs); }); }
        if (socle === "plinthe" && hs > 0) { k.pa("Plinthe", e, 40, 0, L - 2 * e, e, hs); k.pa("Plinthe", e, P - 60, 0, L - 2 * e, e, hs); }
        const top = f.plateau ? H - k.e : H - e;
        k.pa("Côté", 0, 0, z0, e, P, top - z0); k.pa("Côté", L - e, 0, z0, e, P, top - z0);
        k.pa("Dessous", e, 0, z0, L - 2 * e, P, e);
        if (f.plateau) k.plateau("Plateau", -20, -30, top, L + 40, P + 30 + (f.debord || 0), 0); else k.pa("Dessus", 0, 0, top, L, P, e);
        const zi = z0 + e, ztop = f.plateau ? top : top, hi = ztop - zi, ncol = sep + 1, cw = (L - 2 * e - sep * e) / ncol;
        for (let i = 1; i <= sep; i++) k.pa("Séparation", R(e + i * cw + (i - 1) * e), 0, zi, e, P - 5, hi);
        if (!f.ouvert) k.fond("Dos", e, P - 5, zi, L - 2 * e, 5, hi);
        // tiroirs
        let zDr = ztop;
        if (tir > 0) {
          const plein = !!f.tirPlein, th = plein ? hi / tir : Math.min(180, hi / (tir + (por || n ? 1.5 : 0)));
          const cols = f.tirCol === "all" || plein ? ncol : 1;
          for (let c = 0; c < cols; c++) {
            const xc = e + c * (cw + e);
            for (let t = 0; t < tir; t++) {
              const z = R(ztop - (t + 1) * th);
              k.pa("Façade de tiroir", xc + 2, -e, z + 2, cw - 4, e, th - 4);
              k.pa("Côté de tiroir", xc + 13, 0, z + 15, e, P - 60, th - 50); k.pa("Côté de tiroir", xc + cw - 13 - e, 0, z + 15, e, P - 60, th - 50);
              k.pa("Arrière de tiroir", xc + 13 + e, P - 60 - e, z + 15, cw - 26 - 2 * e, e, th - 50);
              k.fond("Fond de tiroir", xc + 13, 0, z + 10, cw - 26, P - 60, 5);
              k.b.slice(-4).forEach((b) => { b.cache = true; });
            }
          }
          zDr = cols === ncol ? R(ztop - tir * th) : ztop;
          if (cols === 1 && !plein) { /* tiroirs dans la 1re colonne seulement : tablettes ailleurs */ }
        }
        // tablettes
        const tabs = [];
        if (n > 0) for (let c = 0; c < ncol; c++) {
          const xc = e + c * (cw + e), zt = tir > 0 && (c === 0 || f.tirCol === "all") && !f.tirPlein ? R(ztop - tir * Math.min(180, hi / (tir + 1.5))) : ztop;
          for (let i = 1; i <= n; i++) { const zz = R(zi + i * (zt - zi) / (n + 1)); k.pa("Tablette", R(xc), 0, zz, R(cw), P - 15, e); tabs.push([R(xc), zz]); }
        }
        if (n > 0) { const por = portee(p, e, p.panneau === "lames" ? "massif" : "panneau"); if (cw > por) { note(`Tablettes de ${R(cw)} mm de large : au-delà de ≈ ${por} mm (ce panneau, cette charge) elles fléchissent. Tasseau raidisseur vissé-collé sous le chant avant de chaque tablette ajouté (ou ajoute une séparation).`); tabs.forEach(([xc, zz]) => k.ta("Raidisseur de tablette", xc, 0, zz - 45, R(cw), 20, 45)); } }
        if (f.barre) k.ta("Barre de penderie (ou tube Ø25)", e, R(P / 2) - 15, ztop - 90, L - 2 * e, 30, 30);
        if (por > 0) { const zb = zi - e, hp = zDr - zb, pw = L / por; for (let i = 0; i < por; i++) k.pa("Porte", R(i * pw + 2), -e - (tir ? 0 : 0), zb + 2, R(pw - 4), e, R(hp - 4)); }
        if (f.mural) k.ta("Tasseau de fixation murale", e, P - 5 - 20, ztop - 70, L - 2 * e, 20, 45);
        return mirror(k.b, P);
      },
      montage: () => [["Socle", ["Pied", "Plinthe"]], ["Dessous + côtés", ["Dessous", "Côté"]], ["Séparations, dos, fixation", ["Séparation", "Dos", "Tasseau de fixation murale"]], ["Tablettes / penderie", ["Tablette", "Raidisseur de tablette", "Barre de penderie (ou tube Ø25)"]], ["Dessus / plateau", ["Dessus", "Plateau"]], ["Tiroirs", ["Côté de tiroir", "Arrière de tiroir", "Fond de tiroir", "Façade de tiroir"]], ["Portes", ["Porte"]]],
      quinc(p) {
        const tir = V(p, cfg, "tir") * (f.tirCol === "all" || f.tirPlein ? V(p, cfg, "sep") + 1 : 1), por = V(p, cfg, "por"), n = V(p, cfg, "n") * (V(p, cfg, "sep") + 1);
        const q = [["Tourillons Ø8 + colle, ou vis 4×40 noyées", 24 + 6 * V(p, cfg, "sep") + 4 * tir], ["Pointes 20 mm / agrafes (dos)", 40]];
        if (n) q.push(["Taquets d'étagère Ø5", n * 4]);
        if (tir) q.push(["Paires de coulisses à billes (longueur ≈ profondeur − 50)", tir], ["Boutons / poignées", tir]);
        if (por) q.push(["Charnières invisibles Ø35 (forêt Forstner 35)", por * (p.H > 1200 ? 3 : 2)], ["Poignées ou boutons", por]);
        if ((f.socle || "pieds") === "roulettes") q.push(["Roulettes Ø50 (2 à frein)", 4]);
        if (f.mural) q.push(["Vis 6×80 + chevilles adaptées au mur", 4]);
        if (p.H > 1000 && !f.mural) q.push(["Fixation murale anti-basculement", 1]);
        if (f.barre) q.push(["Supports de tringle", 2]);
        return q.concat(cfg.quinc || []);
      },
      etapes: () => ["Faire découper les panneaux en magasin selon le plan de découpe (ou découper à la scie circulaire + rail).", "Percer les trous de taquets (gabarit, pas de 32 mm) et les logements de charnières avant assemblage.", "Assembler côtés, dessous et dessus (tourillons + colle, ou vis noyées), puis les séparations.", "Clouer le dos en contrôlant les diagonales : c'est lui qui rend le meuble d'équerre.", "Tiroirs : assembler les caissons, poser les coulisses, puis visser les façades en réglant les jours (2–3 mm).", "Poser les portes, régler les charnières, mettre les poignées.", "Chants : bande de chant thermocollante ou ponçage + huile/vernis.", ...(cfg.etapes || [])],
    };
  }
  const CAISSONS = [
    ["commode", { titre: "Commode à tiroirs", cat: "Rangement", mots: "chambre linge tiroirs", resume: "Caisson sur pieds avec tiroirs sur toute la hauteur.", p: { L: [500, 1400, 900], H: [600, 1200, 850], P: [350, 550, 450], tir: [2, 6, 4], sep: [0, 1, 0], hs: [0, 200, 100] }, fix: { tirPlein: true } }],
    ["chiffonnier", { titre: "Chiffonnier (commode haute)", cat: "Rangement", mots: "chambre tiroirs etroit", resume: "Meuble haut et étroit à nombreux tiroirs.", p: { L: [400, 700, 500], H: [900, 1500, 1200], P: [350, 500, 400], tir: [4, 8, 6], hs: [0, 150, 80] }, fix: { tirPlein: true } }],
    ["buffet", { titre: "Buffet / bahut bas", cat: "Rangement", mots: "salle a manger salon vaisselle enfilade", resume: "Meuble bas à portes et tiroirs, tablettes intérieures.", p: { L: [1000, 2200, 1600], H: [600, 950, 800], P: [380, 550, 450], sep: [1, 3, 2], tir: [0, 2, 1], por: [2, 4, 3], n: [0, 2, 1], hs: [0, 250, 150] }, fix: { tirCol: "all" } }],
    ["armoire", { titre: "Armoire / penderie", cat: "Rangement", mots: "chambre vetements dressing", resume: "Grande armoire à 2 portes, penderie et tablette haute.", p: { L: [800, 1600, 1000], H: [1600, 2200, 2000], P: [500, 650, 580], por: [1, 3, 2] }, fix: { barre: true, socle: "plinthe", hs: 80 } }],
    ["meuble_chaussures", { titre: "Meuble à chaussures fermé", cat: "Rangement", mots: "entree chaussures", resume: "Meuble d'entrée à portes, tablettes pour chaussures, dessus vide-poche.", p: { L: [600, 1400, 900], H: [800, 1300, 1000], P: [250, 400, 320], n: [2, 6, 4], por: [1, 3, 2], sep: [0, 2, 1] }, fix: { socle: "plinthe", hs: 60 } }],
    ["meuble_evier", { titre: "Meuble sous évier / sous lavabo", cat: "Maison", mots: "cuisine salle de bain lavabo vasque", resume: "Caisson à 2 portes sans dos (passage des tuyaux), tablette basse.", p: { L: [600, 1200, 800], H: [500, 900, 820], P: [400, 600, 550], por: [1, 2, 2], n: [0, 1, 1] }, fix: { ouvert: true, socle: "pieds", hs: 100 }, etapes: ["Ne pas mettre de dos : percer le passage des tuyaux dans la tablette ; panneau hydrofuge (CTBH) ou mélaminé conseillé."] }],
    ["colonne_sdb", { titre: "Colonne de salle de bain", cat: "Maison", mots: "salle de bain rangement serviettes", resume: "Colonne étroite : niche ouverte, porte basse, tablettes.", p: { L: [300, 600, 400], H: [1200, 2000, 1700], P: [250, 400, 300], n: [2, 6, 4], por: [0, 1, 1] }, fix: { socle: "pieds", hs: 100 } }],
    ["meuble_vinyles", { titre: "Meuble à vinyles / platine", cat: "Rangement", mots: "disques vinyle musique platine salon", resume: "Meuble bas à cases de 330 mm pour vinyles, platine sur le dessus.", p: { L: [700, 1600, 1100], H: [500, 800, 700], P: [350, 450, 400], sep: [1, 4, 2] }, fix: { socle: "pieds", hs: 150 } }],
    ["meuble_bar", { titre: "Meuble bar / cave à bouteilles", cat: "Maison", mots: "bar alcool bouteilles verres", resume: "Meuble à portes avec plateau débordant, tablettes pour bouteilles et verres.", p: { L: [800, 1600, 1000], H: [900, 1150, 1050], P: [400, 600, 500], por: [1, 3, 2], n: [1, 3, 2], sep: [0, 2, 1] }, fix: { plateau: true, socle: "plinthe", hs: 80, debord: 150 } }],
    ["ilot_cuisine", { titre: "Îlot de cuisine / desserte fixe", cat: "Maison", mots: "cuisine plan de travail ilot", resume: "Caisson à portes et tiroirs, plan de travail débordant pour manger.", p: { L: [900, 2000, 1200], H: [850, 950, 900], P: [500, 700, 600], por: [0, 3, 2], tir: [0, 3, 1], n: [0, 2, 1], sep: [0, 2, 1] }, fix: { plateau: true, socle: "plinthe", hs: 100, debord: 250, tirCol: "all" } }],
    ["vaisselier", { titre: "Vaisselier / meuble haut de cuisine", cat: "Maison", mots: "cuisine vaisselle haut mural", resume: "Meuble mural à portes et tablettes.", p: { L: [400, 1200, 800], H: [400, 900, 700], P: [250, 380, 320], por: [1, 3, 2], n: [1, 3, 2] }, fix: { mural: true, socle: "aucun" } }],
    ["servante_atelier", { titre: "Servante d'atelier à tiroirs", cat: "Atelier", mots: "garage outils roulettes rangement", resume: "Caisson à tiroirs sur roulettes, dessus de travail.", p: { L: [500, 900, 650], H: [700, 1000, 850], P: [400, 600, 500], tir: [3, 7, 5] }, fix: { tirPlein: true, socle: "roulettes", plateau: true } }],
    ["meuble_tv_portes", { titre: "Meuble TV à portes et niche", cat: "Rangement", mots: "salon television", resume: "Meuble bas : niches ouvertes et portes basculantes.", p: { L: [1000, 2000, 1500], H: [350, 600, 450], P: [350, 500, 420], sep: [1, 3, 2], por: [1, 3, 2], hs: [0, 250, 150] } }],
    ["banquette_coffre", { titre: "Banquette coffre", cat: "Maison", mots: "assise rangement entree coffre", resume: "Banquette dont l'assise sert de couvercle (coffre de rangement).", p: { L: [800, 1800, 1200], H: [400, 480, 450], P: [350, 500, 420], sep: [0, 2, 1] }, fix: { socle: "plinthe", hs: 50 }, quinc: [["Charnières piano + compas de couvercle", 2], ["Coussin d'assise", 1]] }],
    ["cache_poubelle", { titre: "Cache-poubelles extérieur", cat: "Jardin", mots: "poubelle conteneur abri exterieur", resume: "Caisson extérieur à portes et couvercle, pour 1 à 3 conteneurs.", p: { L: [700, 2200, 1500], H: [1100, 1400, 1250], P: [700, 900, 800], por: [1, 3, 2], sep: [0, 2, 1] }, fix: { ouvert: true, socle: "pieds", hs: 60 }, ext: true, pan: "lames" }],
    ["cuisine_enfant", { titre: "Cuisine pour enfant", cat: "Enfants", mots: "jouet dinette enfant", resume: "Petit meuble cuisine : plan, porte de four, étagère, (plaques et robinet en déco).", p: { L: [500, 900, 700], H: [450, 700, 550], P: [300, 400, 350], por: [1, 2, 1], n: [1, 2, 1], sep: [0, 1, 1] }, fix: { socle: "plinthe", hs: 40 }, quinc: [["Robinet déco, boutons, bol inox", 1]] }],
    ["chevet_tiroir", { titre: "Table de chevet à tiroir", cat: "Maison", mots: "chambre lit nuit tiroir", resume: "Caisson sur pieds avec un tiroir et une niche.", p: { L: [350, 600, 450], H: [450, 700, 550], P: [300, 450, 350], tir: [1, 2, 1], hs: [100, 250, 150] } }],
    ["chevet_suspendu", { titre: "Chevet suspendu", cat: "Maison", mots: "chambre mural flottant", resume: "Petite caisse murale avec niche et tablette.", p: { L: [300, 500, 400], H: [150, 350, 250], P: [200, 350, 280], tir: [0, 1, 0] }, fix: { mural: true, socle: "aucun" } }],
    ["caisson_bureau", { titre: "Caisson de bureau à tiroirs", cat: "Maison", mots: "bureau tiroirs dossier", resume: "Caisson sur roulettes à glisser sous un bureau.", p: { L: [350, 500, 420], H: [500, 700, 600], P: [400, 600, 500], tir: [2, 4, 3] }, fix: { tirPlein: true, socle: "roulettes" } }],
    ["meuble_rangement_jouets", { titre: "Meuble à casiers pour jouets", cat: "Enfants", mots: "enfant jouets bacs rangement", resume: "Meuble bas à cases pour bacs de rangement.", p: { L: [600, 1400, 1000], H: [500, 1000, 700], P: [300, 400, 330], sep: [1, 3, 2], n: [1, 3, 1] }, fix: { socle: "plinthe", hs: 40 } }],
  ];
  CAISSONS.forEach(([id, cfg]) => add(id, caisson(cfg)));

  // =============== 2. TABLES ===============
  function table(cfg) {
    const f = cfg.fix || {};
    return {
      titre: cfg.titre, cat: cfg.cat, mots: cfg.mots, resume: cfg.resume, ext: !!cfg.ext,
      params: mkParams(Object.assign({ snap: { l: "plateau" }, long: ["L"] }, cfg), [pBois(cfg.ext ? "douglas" : "pin", cfg.ext ? BOIS_EXT : BOIS_ALL), pStruct(!cfg.ext), pPlat(cfg.ext ? "lames" : "jointif"), pAj(), pCharge(cfg.charge)]),
      build(p) {
        const k = K(p), { L, l, H } = p, big = H > 600 && !f.fin, w = k.sw(big), hp = H - k.se, ins = f.ins != null ? f.ins : 30;
        k.plateau("Plateau", 0, 0, hp, L, l, cfg.ext ? 5 : 3);
        const pts = legs4(L, l, ins, w); if (L > 1800) pts.push([R(L / 2 - w / 2), ins], [R(L / 2 - w / 2), l - ins - w]);
        pts.forEach(([x, y]) => k.st("Pied", big, x, y, 0, w, w, hp));
        cadre(k, "Ceinture", L, l, ins, w, hp - (k.met ? 40 : 90), k.met ? 0 : 90, false);
        const pt = portee(p, k.se, k.tm ? "tole" : "massif"), s2 = k.sw(false);
        appuis(ins + s2, L - ins - s2, pt, "Plateau").forEach((x) => k.st("Traverse sous plateau", false, x - s2 / 2, ins + s2, hp - s2, s2, l - 2 * ins - 2 * s2, s2));
        if (f.tablette) { appuis(ins + s2, L - ins - s2, pt).forEach((x) => k.st("Traverse sous tablette", false, x - s2 / 2, ins + s2, 150, s2, l - 2 * ins - 2 * s2, s2)); cadre(k, "Cadre de tablette", L, l, ins, w, 150, 0, false); k.plateau("Tablette basse", ins + w, ins + k.sw(false), 150 + k.sw(false), L - 2 * ins - 2 * w, l - 2 * ins - 2 * k.sw(false), 10); }
        if (f.voile) k.pl("Voile de fond (raidisseur)", ins + w, l - ins - k.e, hp - 300, L - 2 * ins - 2 * w, k.e, 200);
        if (f.repose) cadre(k, "Repose-pieds", L, l, ins, w, 250, 0, false);
        return k.b;
      },
      montage: () => [["Pieds + ceinture", ["Pied", "Ceinture", "Traverse sous plateau"]], ["Renforts, tablette", ["Traverse sous tablette", "Cadre de tablette", "Tablette basse", "Tablette basse (tôle)", "Voile de fond (raidisseur)", "Repose-pieds"]], ["Plateau", ["Plateau", "Plateau (tôle)"]]],
      quinc: (p) => p.structure === "bois" ? [["Vis 6×80 ou tourillons Ø10 + colle", 16], ["Taquets de fixation de plateau", 8], ["Vis 4×30", 20]] : [["Vis 5×30 tête ronde", 16], ["Patins / vérins", 4]],
      etapes: (p) => [p.structure === "bois" ? "Assembler les pieds deux à deux avec la ceinture (colle + vis 6×80 pré-percées ou tourillons), puis relier." : "Couper, ébavurer, souder (ou boulonner) les cadres de pieds, meuler, peindre.", "Contrôler l'équerre (diagonales égales) et le non-boitement sur un sol plan.", "Plateau selon le choix (lames, planches collées ou lamellé-collé), poncé, chanfreiné.", "Fixer le plateau par dessous (taquets ou trous oblongs : le bois doit pouvoir bouger).", ...(cfg.etapes || [])],
    };
  }
  const TABLES = [
    ["bureau", { titre: "Bureau", cat: "Maison", mots: "travail ordinateur teletravail", resume: "Bureau simple avec voile de fond anti-oscillation.", p: { L: [900, 1800, 1300], l: [500, 800, 650], H: [720, 780, 750] }, fix: { voile: true } }],
    ["mange_debout", { titre: "Table haute / mange-debout", cat: "Maison", mots: "bar cuisine haute apero", resume: "Table haute avec repose-pieds.", p: { L: [600, 1800, 1200], l: [400, 800, 600], H: [950, 1100, 1050] }, fix: { repose: true } }],
    ["table_enfant", { titre: "Table d'enfant", cat: "Enfants", mots: "enfant dessin maternelle", resume: "Petite table basse pour enfant.", p: { L: [500, 1000, 700], l: [400, 700, 500], H: [420, 600, 500] }, fix: { fin: true } }],
    ["table_appoint", { titre: "Table d'appoint / bout de canapé", cat: "Maison", mots: "salon canape petite table", resume: "Petite table avec tablette basse.", p: { L: [350, 600, 450], l: [300, 500, 400], H: [450, 650, 550] }, fix: { tablette: true, fin: true } }],
    ["sellette", { titre: "Sellette / porte-plante", cat: "Maison", mots: "plante pot support haut", resume: "Petite table haute et étroite pour plante ou lampe.", p: { L: [250, 400, 300], l: [250, 400, 300], H: [500, 1000, 750] }, fix: { fin: true, tablette: true } }],
    ["table_jardin_c", { titre: "Table de jardin", cat: "Jardin", mots: "terrasse exterieur repas", resume: "Table d'extérieur en lames espacées.", p: { L: [1000, 2400, 1600], l: [700, 1000, 850], H: [720, 760, 740] }, ext: true }],
    ["table_salon_jardin", { titre: "Table basse de jardin", cat: "Jardin", mots: "terrasse salon exterieur", resume: "Table basse d'extérieur à lames, tablette basse.", p: { L: [700, 1400, 1000], l: [450, 800, 600], H: [350, 450, 400] }, fix: { tablette: true, fin: true }, ext: true }],
    ["table_atelier_scie", { titre: "Desserte pour scie à onglets", cat: "Atelier", mots: "scie onglets support table atelier", resume: "Table de la hauteur de travail, avec tablette ; la scie est posée au centre, les rallonges de chaque côté.", p: { L: [1000, 2400, 1600], l: [450, 700, 550], H: [780, 900, 850] }, fix: { tablette: true }, etapes: ["Régler la hauteur des rallonges latérales exactement au niveau de la table de la scie (cales)."] }],
  ];
  TABLES.forEach(([id, cfg]) => add(id, table(cfg)));

  // =============== 3. ÉTAGÈRES OUVERTES ===============
  function etagere(cfg) {
    const f = cfg.fix || {};
    return {
      titre: cfg.titre, cat: cfg.cat, mots: cfg.mots, resume: cfg.resume, ext: !!cfg.ext,
      params: mkParams(Object.assign({ snap: { P: "plateau" }, long: ["L"] }, cfg), [pBois(cfg.ext ? "douglas" : "pin", cfg.ext ? BOIS_EXT : BOIS_ALL), pStruct(true), pPlat("lames"), pAj(), pCharge(cfg.charge)]),
      build(p) {
        const k = K(p), { L, H, P, n } = p, w = k.sw(false);
        if (f.gradins) {
          const d = Math.max(R(P / n), 2 * w + 40);
          [0, L - w].forEach((x) => k.st("Montant arrière", false, x, P - w, 0, w, w, H));
          for (let i = 0; i < n; i++) { const z = R(150 + i * (H - 150 - k.se) / Math.max(1, n - 1)), y0 = Math.max(0, R(P - (n - i) * d)); [0, L - w].forEach((x) => { k.st("Montant avant", false, x, y0, 0, w, w, z); k.st("Traverse de gradin", false, x, y0 + w, z - w, w, Math.max(20, P - y0 - 2 * w), w); }); k.plateau("Gradin", 0, y0, z, L, P - y0, 5); }
          k.st("Raidisseur", false, w, P - w, 100, L - 2 * w, w, w);
          return k.b;
        }
        legs4(L, P, 0, w).forEach(([x, y]) => k.st("Montant", false, x, y, 0, w, w, H));
        for (let i = 0; i < n; i++) { const z = R((f.z0 || 80) + i * ((H - (f.z0 || 80) - k.se - w) / Math.max(1, n - 1))); [0, L - w].forEach((x) => k.st("Traverse de tablette", false, x, w, z, w, P - 2 * w, w)); k.plateau("Tablette", 0, 0, z + w, L, P, f.gap || 5); }
        k.st("Raidisseur arrière", false, w, P - w, H - w, L - 2 * w, w, w); k.st("Raidisseur arrière", false, w, P - w, f.z0 || 80, L - 2 * w, w, w);
        if (f.barre) k.st("Barre de penderie", false, w, R(P / 2 - w / 2), H - w, L - 2 * w, w, w);
        appuis(w, L - w, portee(p, k.se, k.tm ? "tole" : "massif"), "Tablettes").forEach((x) => { k.st("Montant intermédiaire", false, x - w / 2, 0, 0, w, w, H); k.st("Montant intermédiaire", false, x - w / 2, P - w, 0, w, w, H); for (let i = 0; i < n; i++) { const z = R((f.z0 || 80) + i * ((H - (f.z0 || 80) - k.se - w) / Math.max(1, n - 1))); k.st("Traverse de tablette", false, x - w / 2, w, z, w, P - 2 * w, w); } });
        return k.b;
      },
      montage: () => [["Échelles de côté", ["Montant", "Montant intermédiaire", "Montant arrière", "Montant avant", "Traverse de tablette", "Traverse de gradin"]], ["Raidisseurs", ["Raidisseur arrière", "Raidisseur", "Barre de penderie"]], ["Tablettes", ["Tablette", "Gradin", "Tablette (tôle)", "Gradin (tôle)"]]],
      quinc: (p) => [["Vis 5×70 / équerres", p.n * 4 + 12], ["Vis 4×40 (tablettes)", p.n * 8], ["Fixation murale", 2]].concat(cfg.quinc || []),
      etapes: (p) => [C.lib.k0(p) + " les deux échelles de côté.", "Relier par les raidisseurs, contrôler les diagonales.", "Poser et visser les tablettes.", "Fixer au mur au-delà de 1,2 m de haut.", ...(cfg.etapes || [])],
    };
  }
  const ETAGERES = [
    ["etagere_garage", { charge: "lourde", titre: "Rayonnage de garage profond", cat: "Atelier", mots: "garage cave stockage cartons rayonnage", resume: "Rayonnage robuste et profond pour bacs et cartons.", p: { L: [1000, 2400, 1800], H: [1500, 2400, 2000], P: [400, 800, 600], n: [3, 6, 4] }, fix: { gap: 10 } }],
    ["etagere_plantes", { titre: "Étagère à plantes en gradins", cat: "Jardin", mots: "plantes pots balcon gradins escalier", resume: "Gradins pour pots de fleurs, en intérieur ou balcon.", p: { L: [500, 1500, 900], H: [600, 1400, 1000], P: [300, 800, 600], n: [2, 5, 3] }, fix: { gradins: true }, ext: true }],
    ["dressing_ouvert", { titre: "Dressing ouvert / portant à étagères", cat: "Rangement", mots: "vetements chambre penderie dressing", resume: "Structure ouverte avec barre de penderie et tablettes basses.", p: { L: [800, 2000, 1200], H: [1600, 2200, 1900], P: [400, 600, 500], n: [2, 4, 2] }, fix: { barre: true, z0: 100 } }],
    ["etagere_chaussures_ouverte", { titre: "Étagère à chaussures ouverte", cat: "Rangement", mots: "entree chaussures", resume: "Étagère basse à 3–5 niveaux de lames.", p: { L: [500, 1400, 800], H: [400, 1000, 700], P: [250, 400, 300], n: [2, 5, 3] }, fix: { gap: 15, z0: 40 } }],
    ["etagere_bocaux", { charge: "lourde", titre: "Étagère de cellier / à bocaux", cat: "Rangement", mots: "cellier conserves bocaux cave cuisine", resume: "Étagère peu profonde pour bocaux et conserves.", p: { L: [600, 1600, 1000], H: [1000, 2200, 1800], P: [150, 300, 220], n: [4, 9, 7] } }],
    ["etagere_bois_chauffage", { titre: "Étagère à bois de chauffage intérieure", cat: "Maison", mots: "buches cheminee poele bois", resume: "Range-bûches d'intérieur à 2–3 niveaux.", p: { L: [400, 1200, 600], H: [600, 1500, 1000], P: [300, 450, 350], n: [2, 4, 3] } }],
  ];
  ETAGERES.forEach(([id, cfg]) => add(id, etagere(cfg)));

  // =============== 4. BOÎTES / BACS ===============
  function boite(cfg) {
    const f = cfg.fix || {};
    return {
      titre: cfg.titre, cat: cfg.cat, mots: cfg.mots, resume: cfg.resume, ext: !!cfg.ext,
      params: mkParams(cfg, [pPan(cfg.pan || "lames"), pBois(cfg.bois || (cfg.ext ? "douglas" : "pin"), cfg.ext ? BOIS_EXT : BOIS_ALL)]),
      build(p) {
        const k = K(p), e = f.e || k.pe, { L, P, H } = p, nc = V(p, cfg, "nc"), zp = f.pieds || 0;
        if (zp) legs4(L, P, 0, 45).forEach(([x, y]) => k.ta("Pied", x, y, 0, 45, 45, zp + H));
        k.pa("Face avant/arrière", 0, 0, zp, L, e, H); k.pa("Face avant/arrière", 0, P - e, zp, L, e, H);
        k.pa("Côté", 0, e, zp, e, P - 2 * e, H + (f.poignee === "cotes" ? 40 : 0)); k.pa("Côté", L - e, e, zp, e, P - 2 * e, H + (f.poignee === "cotes" ? 40 : 0));
        if (f.fond !== "aucun") (f.fond === "lattes" ? (nom, x, y, z, dx, dy, dz) => lattes(dy, k.w, 10).forEach((s) => k.pl(nom, x, y + s.pos, z, dx, s.w, k.e)) : k.pa)("Fond", e, e, zp + (f.fondHaut || 0), L - 2 * e, P - 2 * e, e);
        for (let i = 1; i <= nc; i++) k.pa("Cloison", R(e + i * (L - 2 * e) / (nc + 1) - e / 2), e, zp + e, e, P - 2 * e, H - e - (f.couvercle ? 5 : 0));
        if (f.poignee === "barre") { k.pa("Cloison centrale (poignée)", e, R(P / 2 - e / 2), zp + e, L - 2 * e, e, H + 120); k.ta("Poignée", -10, R(P / 2) - 15, zp + H + 90, L + 20, 30, 30); }
        if (f.couvercle) k.pa("Couvercle", 0, 0, zp + H, L, P + (f.couvercle === "pente" ? 30 : 0), e);
        if (f.toit) { k.pa("Toit", -30, -40, zp + H, L + 60, P + 60, e); }
        return k.b;
      },
      montage: () => [["Pieds", ["Pied"]], ["Faces et côtés", ["Face avant/arrière", "Côté"]], ["Fond et cloisons", ["Fond", "Cloison", "Cloison centrale (poignée)"]], ["Couvercle / poignée", ["Couvercle", "Toit", "Poignée"]]],
      quinc: (p) => [["Vis 4×40 ou pointes + colle", 16 + 4 * V(p, cfg, "nc")]].concat(f.couvercle === "charniere" ? [["Charnières laiton", 2], ["Fermoir / aimant", 1]] : []).concat(cfg.quinc || []),
      etapes: () => ["Débiter faces, côtés et fond ; pour une boîte soignée, assemblage à queues droites ou à rainures, sinon colle + pointes.", "Assembler les 4 côtés à plat sur une surface plane, vérifier les diagonales.", "Coller ou visser le fond, poser les cloisons.", "Poncer, adoucir les arêtes, finition.", ...(cfg.etapes || [])],
    };
  }
  const BOITES = [
    ["caisse_outils", { titre: "Caisse à outils de menuisier", cat: "Atelier", mots: "boite outils transport poignee", resume: "Caisse ouverte à poignée centrale, ancestrale et pratique.", p: { L: [400, 800, 550], P: [200, 350, 260], H: [100, 250, 180] }, fix: { poignee: "barre" } }],
    ["boite_a_vis", { titre: "Boîte de rangement à compartiments", cat: "Atelier", mots: "vis visserie compartiments tri", resume: "Boîte à cloisons pour vis, clous, petites pièces.", p: { L: [250, 600, 400], P: [150, 350, 250], H: [50, 150, 80], nc: [1, 6, 3] }, fix: { poignee: "barre" } }],
    ["boite_the", { titre: "Boîte à thé / à épices à couvercle", cat: "Petits objets", mots: "the tisane cuisine cadeau couvercle", resume: "Boîte à compartiments et couvercle à charnières.", p: { L: [150, 400, 250], P: [100, 250, 160], H: [60, 120, 90], nc: [1, 5, 2] }, fix: { couvercle: "charniere", e: 12 }, bois: "chene" }],
    ["boite_bijoux", { titre: "Boîte à bijoux", cat: "Petits objets", mots: "bijoux cadeau couvercle", resume: "Petite boîte soignée à couvercle et compartiments.", p: { L: [150, 350, 220], P: [100, 250, 150], H: [50, 120, 80], nc: [0, 3, 2] }, fix: { couvercle: "charniere", e: 10 }, bois: "chene" }],
    ["caisse_vin", { titre: "Caisse à vin / caisse cadeau", cat: "Petits objets", mots: "bouteilles vin cadeau", resume: "Caisse pour 1 à 6 bouteilles avec couvercle coulissant ou posé.", p: { L: [100, 500, 330], P: [100, 300, 180], H: [300, 360, 340] }, fix: { couvercle: "pose" } }],
    ["boite_aux_lettres", { titre: "Boîte aux lettres", cat: "Jardin", mots: "courrier facteur lettres poteau", resume: "Boîte aux lettres en bois avec toit, porte de relevage et fente (respecter la norme La Poste : ouverture ≥ 250×40 mm).", p: { L: [300, 450, 350], P: [200, 380, 300], H: [250, 450, 350] }, fix: { toit: true }, ext: true, quinc: [["Charnières + serrure de boîte aux lettres", 1], ["Plaque nom", 1]], etapes: ["Découper la fente d'au moins 250 × 40 mm et la porte de relevage (charnières + serrure).", "Poser sur un poteau 70×70 scellé ou contre un mur."] }],
    ["coffre_bois", { titre: "Coffre à bûches / à bois", cat: "Maison", mots: "bois cheminee buches poele", resume: "Coffre à couvercle pour bûches, à côté du poêle.", p: { L: [500, 1200, 700], P: [300, 500, 400], H: [400, 700, 500] }, fix: { couvercle: "charniere", fond: "lattes", pieds: 60 } }],
    ["jardiniere_haute", { titre: "Jardinière haute sur pieds", cat: "Jardin", mots: "fleurs plantes pot bac balcon", resume: "Bac à fleurs surélevé sur 4 pieds.", p: { L: [400, 1200, 800], P: [250, 500, 350], H: [200, 400, 300] }, fix: { fond: "lattes", fondHaut: 0, pieds: 500 }, ext: true, quinc: [["Géotextile / film", 1]] }],
    ["bac_compost", { titre: "Bac à compost en lames", cat: "Jardin", mots: "compost dechets jardin", resume: "Composteur carré en lames ajourées, sans fond.", p: { L: [600, 1200, 1000], P: [600, 1200, 1000], H: [600, 1000, 800] }, fix: { fond: "aucun", couvercle: "pose" }, ext: true }],
    ["porte_revues", { titre: "Porte-revues / range-dossiers", cat: "Petits objets", mots: "magazines journaux bureau", resume: "Bac ouvert à poignées latérales.", p: { L: [250, 450, 350], P: [150, 300, 220], H: [200, 400, 300] }, fix: { poignee: "cotes" } }],
    ["boite_pain", { titre: "Boîte à pain", cat: "Petits objets", mots: "cuisine pain huche", resume: "Huche à pain à couvercle.", p: { L: [300, 500, 400], P: [200, 300, 250], H: [150, 250, 200] }, fix: { couvercle: "charniere" }, bois: "chene" }],
    ["gamelle_surelevee", { titre: "Support de gamelles surélevé (chien/chat)", cat: "Animaux", mots: "chien chat gamelle eau croquettes", resume: "Petit caisson à 2 découpes pour gamelles inox.", p: { L: [300, 600, 450], P: [200, 350, 250], H: [80, 400, 200] }, fix: { couvercle: "pose" }, quinc: [["Gamelles inox à rebord", 2], ["Patins antidérapants", 4]], etapes: ["Tracer et découper les 2 trous du dessus à la scie cloche ou sauteuse, au diamètre sous le rebord des gamelles."] }],
  ];
  BOITES.forEach(([id, cfg]) => add(id, boite(cfg)));

  // =============== 5. CADRES ===============
  function cadreM(cfg) {
    const f = cfg.fix || {};
    return {
      titre: cfg.titre, cat: cfg.cat, mots: cfg.mots, resume: cfg.resume,
      params: mkParams(cfg, [pBois(cfg.bois || "chene", BOIS_INT)]),
      build(p) {
        const k = K(p), b = p.b || f.b || 40, e = k.e, np = V(p, cfg, "nb") || 1, W = p.l, H = p.H, gap = f.gap || 0;
        for (let i = 0; i < np; i++) {
          const x0 = i * (W + 2 * b + gap);
          k.pl("Montant de cadre", x0, 0, 0, b, e, H + 2 * b); k.pl("Montant de cadre", x0 + W + b, 0, 0, b, e, H + 2 * b);
          k.pl("Traverse de cadre", x0 + b, 0, 0, W, e, b); k.pl("Traverse de cadre", x0 + b, 0, H + b, W, e, b);
          if (f.fond === "panneau") k.fond("Fond (CP 5 mm / liège / ardoise)", x0 + b - 6, e, b - 6, W + 12, 5, H + 12);
          if (f.fond === "lames") lattes(W, k.w, 0).forEach((s) => k.pl("Remplissage en lames", x0 + b + s.pos, 6, b, s.w, k.e, H));
          if (f.pieds) k.ta("Pied", x0, -150, 0, W + 2 * b, 45, 45);
        }
        return k.b;
      },
      montage: () => [["Montants et traverses (coupes d'onglet 45° ou mi-bois)", ["Montant de cadre", "Traverse de cadre"]], ["Fond / remplissage", ["Fond (CP 5 mm / liège / ardoise)", "Remplissage en lames", "Pied"]]],
      quinc: (p) => [["Colle + agrafes ondulées ou pointes", 1], ["Pattes de fixation / crochets", 2]].concat(cfg.quinc ? cfg.quinc(p) : []),
      etapes: () => ["Usiner une feuillure de 10×8 mm à la défonceuse sur l'arrière des baguettes (pour le verre / fond).", "Couper les angles à 45° (scie à onglets) en mesurant côté feuillure.", "Coller en serrant avec une sangle de cadre, vérifier l'équerre, agrafes ondulées derrière.", "Poncer, finition, poser fond, verre ou miroir et attaches.", ...(cfg.etapes || [])],
    };
  }
  const CADRES = [
    ["cadre_photo", { titre: "Cadre photo / tableau", cat: "Petits objets", mots: "photo affiche tableau deco", resume: "Cadre à feuillure, coupes d'onglet.", p: { l: [100, 1000, 300], H: [100, 1000, 400], b: [20, 80, 40] }, lab: { l: "Largeur de la vue", H: "Hauteur de la vue", b: "Largeur des baguettes" }, fix: { fond: "panneau" }, quinc: () => [["Verre ou plexiglas à la dimension", 1]] }],
    ["cadre_miroir", { titre: "Miroir à cadre bois", cat: "Maison", mots: "miroir entree salle de bain", resume: "Cadre large autour d'un miroir du commerce.", p: { l: [300, 1000, 500], H: [400, 1800, 800], b: [40, 120, 70] }, lab: { l: "Largeur du miroir", H: "Hauteur du miroir", b: "Largeur du cadre" }, fix: { fond: "panneau" }, quinc: (p) => [[`Miroir ${p.l + 16}×${p.H + 16} mm (miroiterie)`, 1], ["Colle miroir (néoprène spéciale)", 1]] }],
    ["tableau_liege", { titre: "Tableau liège / ardoise / aimanté", cat: "Petits objets", mots: "memo tableau noir craie cuisine bureau", resume: "Cadre avec fond liège, peinture ardoise ou tôle aimantée.", p: { l: [300, 1200, 600], H: [300, 1000, 400], b: [30, 70, 40] }, lab: { l: "Largeur utile", H: "Hauteur utile" }, fix: { fond: "panneau" }, quinc: () => [["Plaque de liège 5 mm ou peinture ardoise ou tôle", 1]] }],
    ["tete_lit_cadre", { titre: "Tête de lit à lames", cat: "Maison", mots: "chambre lit tete de lit", resume: "Grand cadre rempli de lames verticales, fixé au mur ou au lit.", p: { l: [900, 1900, 1400], H: [400, 1000, 600], b: [45, 90, 70] }, lab: { l: "Largeur utile (≈ largeur du lit)", H: "Hauteur utile" }, fix: { fond: "lames" }, bois: "pin" }],
    ["paravent", { titre: "Paravent 3 panneaux", cat: "Maison", mots: "separation chambre cache", resume: "Panneaux cadres reliés par charnières, remplissage en lames.", p: { l: [350, 600, 450], H: [1400, 1900, 1700], b: [40, 70, 45], nb: [2, 5, 3] }, lab: { l: "Largeur d'un panneau", H: "Hauteur", nb: "Nombre de panneaux" }, fix: { fond: "lames", gap: 10 }, bois: "pin", quinc: (p) => [["Charnières 2 sens (paravent)", (p.nb - 1) * 3]] }],
    ["cadre_moustiquaire", { titre: "Cadre moustiquaire de fenêtre", cat: "Maison", mots: "moustique fenetre insecte", resume: "Cadre léger tendu de toile moustiquaire.", p: { l: [400, 1400, 800], H: [400, 1600, 1000], b: [25, 45, 35] }, fix: { fond: "aucun" }, bois: "pin", quinc: () => [["Toile moustiquaire + baguette ou agrafes", 1], ["Tourniquets de fixation", 4]] }],
  ];
  CADRES.forEach(([id, cfg]) => add(id, cadreM(cfg)));

  // =============== 6. PLANCHES MURALES ===============
  function murale(cfg) {
    const f = cfg.fix || {};
    return {
      titre: cfg.titre, cat: cfg.cat, mots: cfg.mots, resume: cfg.resume,
      params: mkParams(cfg, [pBois(cfg.bois || "chene", BOIS_ALL)]),
      build(p) {
        const k = K(p), { L } = p, Hb = p.H || k.w, e = k.e, nb = V(p, cfg, "nb");
        k.pl("Planche murale", 0, 0, 0, L, e, Hb);
        if (f.tablette) k.pl("Tablette", 0, -f.tablette, Hb - e, L, f.tablette, e);
        if (f.barres) for (let i = 0; i < nb; i++) k.ta(f.barreNom || "Barre", 15, -(f.bp || 45), R(20 + i * (Hb - 60) / Math.max(1, nb - 1)), L - 30, f.bp || 45, f.bh || 30);
        if (f.bras) for (let i = 0; i < nb; i++) k.ta(f.brasNom || "Bras", R(30 + i * (L - 90) / Math.max(1, nb - 1)), -(f.bras), R(Hb / 2 - 22), 45, f.bras, 45);
        if (f.consoles) [20, L - 20 - e].forEach((x) => k.pl("Console", x, -f.tablette + 10, Hb - 100 - e, e, f.tablette - 10, 100));
        return k.b;
      },
      montage: () => [["Planche fixée au mur (niveau)", ["Planche murale"]], ["Accessoires", ["Barre", "Bras", "Console", "Tablette", f.barreNom || "Barre", f.brasNom || "Bras"]]],
      quinc: (p) => [["Vis 6×80 + chevilles adaptées", Math.max(2, Math.ceil(p.L / 400) * 2)], ["Vis 4×50", 8]].concat(cfg.quinc ? cfg.quinc(p) : []),
      etapes: () => ["Préparer et poncer la planche, percer les accessoires avant la pose.", "Fixer au mur bien de niveau (chevilles adaptées : béton, brique, plaque de plâtre).", ...(cfg.etapes || [])],
    };
  }
  const MURALES = [
    ["porte_couteaux", { titre: "Barre à couteaux aimantée", cat: "Petits objets", mots: "cuisine couteaux aimant", resume: "Planche de bois dur avec aimants néodyme encastrés.", p: { L: [250, 700, 450], H: [40, 80, 60] }, quinc: (p) => [["Aimants néodyme Ø20×5", Math.ceil(p.L / 60)], ["Colle époxy", 1]], etapes: ["Percer à la mèche Forstner Ø20 par l'arrière, à 4 mm de la face, tous les 60 mm ; coller les aimants à l'époxy.", "Huile alimentaire."] }],
    ["porte_cles", { titre: "Porte-clés / vide-poche mural", cat: "Petits objets", mots: "cles entree crochets", resume: "Planche murale à crochets avec petite tablette.", p: { L: [200, 600, 350], nb: [3, 8, 5] }, lab: { nb: "Crochets" }, fix: { tablette: 80, consoles: true }, quinc: (p) => [["Crochets / patères", p.nb]] }],
    ["porte_bouteilles_mural", { titre: "Porte-bouteilles mural", cat: "Maison", mots: "vin bouteilles mural cave", resume: "Planche verticale avec bras percés pour bouteilles couchées.", p: { L: [300, 1200, 600], nb: [2, 8, 4] }, lab: { nb: "Bouteilles" }, fix: { bras: 150, brasNom: "Bras percé Ø30" } }],
    ["support_velo", { titre: "Support vélo mural", cat: "Rangement", mots: "velo garage mural accroche", resume: "Planche murale avec 2 bras pour poser le cadre du vélo et tablette casque.", p: { L: [400, 700, 500], H: [145, 400, 300] }, fix: { bras: 350, brasNom: "Bras porte-vélo (feutrine)", tablette: 150 }, bois: "chene", quinc: () => [["Feutrine adhésive", 1]], etapes: ["Fixer dans un mur plein (béton, brique) avec 4 chevilles ; charge ≈ 15 kg."] }],
    ["porte_serviettes_mural", { titre: "Porte-serviettes / patère murale", cat: "Maison", mots: "salle de bain serviettes", resume: "Planche murale à patères et tablette.", p: { L: [300, 900, 600], nb: [2, 6, 3] }, lab: { nb: "Patères" }, fix: { tablette: 120, consoles: true }, quinc: (p) => [["Patères inox", p.nb]] }],
    ["etagere_toilettes", { titre: "Étagère au-dessus des WC", cat: "Maison", mots: "toilettes wc papier rangement", resume: "Planche murale avec tablette sur consoles.", p: { L: [400, 800, 600] }, fix: { tablette: 200, consoles: true } }],
  ];
  MURALES.forEach(([id, cfg]) => add(id, murale(cfg)));

  // =============== 7. MODÈLES SPÉCIFIQUES ===============
  const quickEt = (arr) => () => arr;
  add("pergola", {
    titre: "Pergola adossée ou autoportante", cat: "Jardin", ext: true, mots: "terrasse ombre toit jardin tonnelle",
    resume: "4 poteaux, 2 poutres, chevrons espacés (couverture toile, canisse ou plantes grimpantes).",
    params: [DIM("L", "Longueur", 2000, 4000, 3000), DIM("P", "Profondeur", 2000, 4000, 3000), DIM("H", "Hauteur sous poutre", 2000, 2400, 2200), DIM("ec", "Écart des chevrons", 300, 600, 400), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H, ec } = p, c = 70; [[0, 0], [L - c, 0], [0, P - c], [L - c, P - c]].forEach(([x, y]) => k.ca("Poteau", x, y, 0, c, c, H));
      [0, P - c].forEach((y) => k.pl("Poutre (2 planches moisées)", -150, y - k.e, H - k.w, L + 300, k.e, k.w)); [0, P - c].forEach((y) => k.pl("Poutre (2 planches moisées)", -150, y + c, H - k.w, L + 300, k.e, k.w));
      const n = Math.floor((L + 200) / ec) + 1; for (let i = 0; i < n; i++) k.ta("Chevron", R(-100 + i * (L + 200 - 45) / (n - 1)), -200, H, 45, P + 400, 45);
      [[0, 0], [L - c, 0], [0, P - c], [L - c, P - c]].forEach(([x, y]) => k.ta("Jambe de force", x + (x ? -400 : c), y, H - k.w - 400, 400, 45, 45)); return k.b; },
    montage: () => [["Poteaux sur platines (scellés)", ["Poteau"]], ["Poutres moisées", ["Poutre (2 planches moisées)"]], ["Jambes de force", ["Jambe de force"]], ["Chevrons", ["Chevron"]]],
    quinc: () => [["Platines / pieds de poteau à sceller ou visser", 4], ["Boulons TRCC M10×160", 16], ["Vis inox 6×100", 60], ["Équerres", 8]],
    etapes: quickEt(["Le dessin simplifie les jambes de force (à couper à 45°).", "Implanter les 4 poteaux (diagonales égales), sceller les platines dans des plots béton 30×30×50.", "Poteaux d'aplomb, étayés provisoirement.", "Poutres moisées (2 planches de part et d'autre des poteaux), boulonnées.", "Jambes de force à 45° dans chaque angle (contreventement indispensable).", "Chevrons vissés tous les 40 cm, débord de 10–20 cm.", "Vérifier la réglementation : une pergola > 5 m² peut nécessiter une déclaration préalable."]),
  });
  add("abri_buches", {
    titre: "Abri à bûches extérieur", cat: "Jardin", ext: true, mots: "bois chauffage buches stere abri",
    resume: "Ossature en poteaux, plancher surélevé, toit mono-pente en lames, côtés ajourés.",
    params: [DIM("L", "Longueur", 1000, 3000, 2000), DIM("P", "Profondeur", 500, 1000, 700), DIM("H", "Hauteur", 1200, 2000, 1600), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H } = p, c = 70; const xs = [0, L - c].concat(L > 1600 ? [R(L / 2 - c / 2)] : []);
      xs.forEach((x) => { k.ca("Poteau avant", x, 0, 0, c, c, H); k.ca("Poteau arrière", x, P - c, 0, c, c, H - 150); k.ta("Traverse de plancher", x, c, 145, 45, P - 2 * c, 45); });
      k.ta("Longeron de plancher", 0, c, 145, L, 45, 45); k.ta("Longeron de plancher", 0, P - c - 45, 145, L, 45, 45);
      lattes(P - 2 * c, k.w, 15).forEach((s) => k.pl("Plancher", 0, c + s.pos, 190, L, s.w, k.e));
      lattes(P + 200, k.w, 0).forEach((s) => k.pl("Toit (lames)", -100, -100 + s.pos, H, L + 200, s.w, k.e));
      [0, L - k.e].forEach((x) => [400, 800, 1200].filter((z) => z < H - 200).forEach((z) => k.pl("Bardage latéral ajouré", x, c, z, k.e, P - 2 * c, k.w))); return k.b; },
    montage: () => [["Poteaux et traverses", ["Poteau avant", "Poteau arrière", "Traverse de plancher"]], ["Plancher", ["Longeron de plancher", "Plancher"]], ["Côtés", ["Bardage latéral ajouré"]], ["Toit", ["Toit (lames)"]]],
    autresFourn: () => [["Bande bitumineuse / shingle ou tôle ondulée sur le toit", "surface + 10 %"], ["Plots béton ou dalles", "4–6"]],
    quinc: () => [["Vis inox 5×70", 60], ["Vis inox 5×50", 80], ["Équerres renforcées", 8]],
    etapes: quickEt(["Poser sur plots béton ou dalles (jamais directement au sol).", "Poteaux avant plus hauts que l'arrière : pente du toit vers l'arrière.", "Plancher à claire-voie (15 mm) pour la ventilation.", "Toit en lames recouvert de shingle ou tôle, débord avant 10 cm.", "Côtés ajourés : le bois doit sécher à l'air."]),
  });
  add("claustra", {
    titre: "Claustra / brise-vue", cat: "Jardin", ext: true, mots: "brise vue palissade cloture separation intimite",
    resume: "Poteaux et lames horizontales espacées.",
    params: [DIM("L", "Longueur totale", 900, 4000, 1800), DIM("H", "Hauteur", 1000, 2000, 1800), DIM("jour", "Espace entre lames", 0, 40, 15, { unit: "" }), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { L, H, jour } = p, c = 70, nt = Math.max(1, Math.ceil((L - c) / 1800)), tw = (L - c) / nt;
      for (let i = 0; i <= nt; i++) k.ca("Poteau", R(i * tw), 0, 0, c, c, H + 500);
      for (let t = 0; t < nt; t++) for (let z = 500; z + k.w <= H + 500; z += k.w + jour) k.pl("Lame", R(t * tw + c), c, z, R(tw - c), k.e, k.w); return k.b; },
    montage: () => [["Poteaux scellés (50 cm enterrés)", ["Poteau"]], ["Lames", ["Lame"]]],
    quinc: () => [["Vis inox 5×50", 120], ["Béton prêt à l'emploi (sacs 25 kg)", "2 par poteau"], ["Chapeaux de poteau", "1 par poteau"]],
    etapes: quickEt(["Sceller les poteaux 50 cm dans le sol (béton) ou sur platines, tous les 1,8 m max.", "Tendre un cordeau pour l'alignement, vérifier l'aplomb.", "Visser les lames de bas en haut avec une cale d'espacement.", "Vérifier le PLU : hauteur de clôture souvent limitée (1,8 à 2 m)."]),
  });
  add("portillon", {
    titre: "Portillon de jardin", cat: "Jardin", ext: true, mots: "porte portail jardin entree cloture",
    resume: "Cadre en Z (écharpe), lames verticales, pour passage piéton.",
    params: [DIM("L", "Largeur", 700, 1200, 900), DIM("H", "Hauteur", 800, 1800, 1000), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { L, H } = p; lattes(L, k.w, 10).forEach((s) => k.pl("Lame verticale", s.pos, 0, 0, s.w, k.e, H));
      [100, H - 245].forEach((z) => k.pl("Traverse", 0, k.e, z, L, k.e, k.w)); k.pl("Écharpe (diagonale, côté gonds en bas)", 100, k.e, 245, L - 200, k.e, H - 490); return k.b; },
    montage: () => [["Lames posées à plat", ["Lame verticale"]], ["Traverses", ["Traverse"]], ["Écharpe", ["Écharpe (diagonale, côté gonds en bas)"]]],
    quinc: () => [["Paumelles / pentures + gonds", 2], ["Loquet ou serrure de portillon", 1], ["Vis inox 5×40", 40]],
    etapes: quickEt(["Poser les lames à plat, visser les 2 traverses.", "L'écharpe part du bas côté gonds vers le haut côté serrure (sinon le portillon s'affaisse).", "Pentures sur les traverses, gonds sur le poteau ; jeu de 10 mm sous le portillon."]),
  });
  add("terrasse_bois", {
    titre: "Terrasse en lames de bois", cat: "Jardin", ext: true, mots: "terrasse deck lames lambourdes exterieur sol",
    resume: "Lambourdes sur plots, lames vissées. Calcul des lames, lambourdes et plots.",
    params: [DIM("L", "Longueur (sens des lames)", 1000, 6000, 3000), DIM("P", "Largeur", 1000, 5000, 2500), DIM("ec", "Entraxe des lambourdes", 400, 600, 500), pBois("autoclave", ["autoclave", "douglas"])],
    build(p) { const k = K(p), { L, P, ec } = p, n = Math.ceil(L / ec) + 1;
      for (let i = 0; i < n; i++) k.ta("Lambourde 45×70", R(Math.min(L - 45, i * ec)), 0, 0, 45, P, 70);
      lattes(P, k.w, 5).forEach((s) => k.pl("Lame de terrasse", 0, s.pos, 70, L, s.w, k.e)); return k.b; },
    montage: () => [["Plots + lambourdes de niveau", ["Lambourde 45×70"]], ["Lames", ["Lame de terrasse"]]],
    autresFourn: (p) => [["Plots réglables", `${(Math.ceil(p.L / p.ec) + 1) * Math.ceil(p.P / 600 + 1)}`], ["Bande bitume / bande de protection de lambourde", `${R((Math.ceil(p.L / p.ec) + 1) * p.P / 1000)} m`], ["Géotextile anti-herbes", `${R(p.L * p.P / 1e6 * 1.1)} m²`]],
    quinc: (p) => [["Vis inox A2 5×50 (2 par lame et par lambourde)", R(2 * (Math.ceil(p.L / p.ec) + 1) * Math.ceil(p.P / 150))]],
    etapes: quickEt(["Le dessin utilise des tasseaux pour les lambourdes : en vrai, lambourdes 45×70 classe 4.", "Décaisser, géotextile, plots tous les 50–60 cm, pente de 1–2 % pour l'eau.", "Lambourdes de niveau, protégées par bande bitume, aboutées sur un plot.", "Lames vissées (2 vis inox pré-percées par appui), jour de 5 mm, joints décalés.", "Les lames sont calculées en longueur : rabouter sur une lambourde (doubler la lambourde à l'about)."]),
  });
  add("table_pique_nique", {
    titre: "Table de pique-nique (bancs intégrés)", cat: "Jardin", ext: true, mots: "jardin camping table banc exterieur",
    resume: "Table et deux bancs solidaires ; piétements ajoutés automatiquement selon la portée des lames, jambes de force.",
    params: [DIM("L", "Longueur", 1200, 3000, 1800, { long: true }), DIM("tl", "Largeur du plateau", 600, 900, 700, { snap: "plateau", gap: 5 }), { id: "piet", label: "Piétements", type: "select", options: [["auto", "Automatique (selon la portée)"], ["2", "2 piétements"], ["3", "3 piétements"], ["4", "4 piétements"]], def: "auto" }, pBois("douglas", BOIS_EXT), pPlat("lames"), pAj()],
    build(p) { const k = K(p), { L, tl } = p, e = k.e, bp = 2 * k.w + 5, pal = p.bois === "palette", deb = 300, W = tl + 2 * deb;
      const sp = (nom, x, y, z, dx, dy, dz) => (pal && Math.max(dx, dy, dz) > 1180 ? (note(`${nom} : plus long qu'une planche de palette, prendre une planche du commerce 27×145.`), k.add(nom, "PIN27", x, y, z, dx, dy, dz)) : k.pl(nom, x, y, z, dx, dy, dz));
      // portée maxi des lames entre appuis
      const portee = e <= 22 ? 800 : e <= 27 ? 1000 : 1200, x0 = 150, x1 = L - 150 - 2 * e;
      let np = p.piet === "auto" ? Math.max(2, Math.ceil((x1 - x0) / portee) + 1) : Number(p.piet);
      if (p.piet === "auto" && np > 2) note(`Portée des lames de ${e} mm limitée à ≈ ${portee} mm : ${np} piétements (dont ${np - 2} central${np > 3 ? "aux" : ""}).`);
      if (p.piet !== "auto" && (x1 - x0) / (np - 1) > portee) note(`Attention : ${R((x1 - x0) / (np - 1))} mm entre piétements, au-delà de la portée conseillée (${portee} mm) pour des lames de ${e} mm : elles vont fléchir.`);
      const xs = []; for (let i = 0; i < np; i++) xs.push(R(x0 + i * (x1 - x0) / (np - 1)));
      k.lames("Plateau", 0, deb, 740, L, lattes(tl, k.w, p.plateau === "jointif" ? 0 : 5), e, { y0: deb + k.w, dy: tl - 2 * k.w });
      [0, W - bp].forEach((y) => k.lames("Assise de banc", 0, y, 440, L, lattes(bp, k.w, 5), e, { y0: y, dy: bp }));
      xs.forEach((x) => { k.pl("Pied (incliné en vrai)", x, deb, 0, e, k.w, 740); k.pl("Pied (incliné en vrai)", x, deb + tl - k.w, 0, e, k.w, 740); sp("Traverse de banc", x + e, 0, 440 - k.w, e, W, k.w); sp("Traverse de plateau", x + e, deb, 740 - k.w, e, tl, k.w); });
      for (let i = 0; i < np - 1; i++) sp("Entretoise", xs[i] + 2 * e, R(deb + tl / 2 - e / 2), 300, xs[i + 1] - xs[i] - 2 * e, e, k.w);
      [xs[0], xs[np - 1]].forEach((x, i) => k.pl("Jambe de force (diagonale à 45° en vrai)", i ? x - 300 : x + 2 * e, R(deb + tl / 2 + e / 2), 300 + k.w, 300, e, 740 - k.w - 300 - k.w));
      return k.b; },
    montage: () => [["Piétements à plat (pieds + traverses)", ["Pied (incliné en vrai)", "Traverse de banc", "Traverse de plateau"]], ["Relever, relier par les entretoises", ["Entretoise"]], ["Jambes de force", ["Jambe de force (diagonale à 45° en vrai)"]], ["Tasseaux de reprise (si raboutage)", ["Tasseau de reprise sous joint (doublé)"]], ["Plateau et assises", ["Plateau", "Assise de banc"]]],
    quinc: () => [["Boulons TRCC M10×120 (pieds/traverses)", 12], ["Vis inox 5×60", 80], ["Vis inox 6×100 (jambes de force)", 8]],
    etapes: quickEt(["Assembler chaque piétement à plat (2 pieds + traverse de banc + traverse de plateau), boulons TRCC.", "Relever les piétements, relier par l'entretoise (ou les entretoises s'il y a un piétement central).", "Jambes de force : de l'entretoise jusque sous le plateau à 45°, une à chaque bout : elles empêchent la table de se déformer dans la longueur.", "Visser plateau et assises (jour 5 mm, joints en quinconce sur tasseaux de reprise si raboutage), arrondir toutes les arêtes."]),
  });
  add("poulailler", {
    titre: "Poulailler surélevé (3–5 poules)", cat: "Animaux", ext: true, mots: "poules poule oeufs volaille",
    resume: "Cabane sur pieds avec pondoir, perchoirs, trappe et rampe.",
    params: [DIM("L", "Longueur", 1000, 1800, 1200), DIM("P", "Profondeur", 700, 1200, 900), DIM("H", "Hauteur de la cabane", 700, 1100, 900), pBois("autoclave", BOIS_EXT), pPan("lames")],
    build(p) { const k = K(p), { L, P, H } = p, e = k.pe, z0 = 600;
      legs4(L, P, 0, 70).forEach(([x, y]) => k.ca("Pied", x, y, 0, 70, 70, z0 + H));
      k.pa("Plancher (amovible pour nettoyage)", 0, 0, z0, L, P, e); k.pa("Paroi arrière", 0, P - e, z0 + e, L, e, H); k.pa("Façade (trappe + porte)", 0, 0, z0 + e, L, e, H); k.pa("Côté", 0, e, z0 + e, e, P - 2 * e, H); k.pa("Côté", L - e, e, z0 + e, e, P - 2 * e, H);
      k.pa("Pondoir (caisse en saillie)", L, R(P / 4), z0 + 150, 350, R(P / 2), 350); k.ta("Perchoir", e, R(P / 3), z0 + 350, L - 2 * e, 45, 45); k.pa("Toit (ouvrant)", -60, -80, z0 + H + e, L + 120, P + 160, e); k.pl("Rampe d'accès", R(L / 2), -900, 0, 250, 900, k.e); return k.b; },
    montage: () => [["Pieds + plancher", ["Pied", "Plancher (amovible pour nettoyage)"]], ["Parois", ["Paroi arrière", "Façade (trappe + porte)", "Côté"]], ["Pondoir et perchoir", ["Pondoir (caisse en saillie)", "Perchoir"]], ["Toit et rampe", ["Toit (ouvrant)", "Rampe d'accès"]]],
    autresFourn: () => [["Shingle / bardeau bitumé (toit)", "1 rouleau"], ["Grillage pour enclos (maille 13 mm)", "selon parcours"]],
    quinc: () => [["Charnières (porte, toit, pondoir)", 6], ["Verrous anti-renard", 3], ["Vis inox 5×50", 100]],
    etapes: quickEt(["Compter 0,5 m² de cabane par poule et 20 cm de perchoir par poule.", "Plancher amovible ou tiroir à fientes pour le nettoyage.", "Pondoir accessible de l'extérieur (couvercle), 1 nid pour 3 poules.", "Aérations hautes grillagées ; verrous solides (renard, fouine).", "Aucun traitement à l'intérieur."]),
  });
  add("cabane_enfant", {
    titre: "Cabane d'enfant sur plancher", cat: "Enfants", ext: true, mots: "cabane jeu jardin enfant",
    resume: "Plancher surélevé, 4 poteaux, murets en lames, toit plat incliné.",
    params: [DIM("L", "Longueur", 1200, 2400, 1600), DIM("P", "Profondeur", 1000, 2000, 1400), DIM("H", "Hauteur sous toit", 1200, 1700, 1400), DIM("zp", "Hauteur du plancher", 100, 1000, 300), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H, zp } = p, c = 70; legs4(L, P, 0, c).forEach(([x, y]) => k.ca("Poteau", x, y, 0, c, c, zp + H));
      [c, P - c - 45].forEach((y) => k.ta("Solive de rive", c, y, zp - 45, L - 2 * c, 45, 45)); lattes(P, k.w, 5).forEach((s) => k.pl("Plancher", 0, s.pos, zp, L, s.w, k.e));
      for (let z = zp + k.e; z < zp + 700; z += k.w + 10) { k.pl("Muret", c, 0, z, L - 2 * c, k.e, k.w); k.pl("Muret", c, P - k.e, z, L - 2 * c, k.e, k.w); k.pl("Muret", 0, c, z, k.e, P - 2 * c, k.w); }
      lattes(P + 300, k.w, 0).forEach((s) => k.pl("Toit", -150, -150 + s.pos, zp + H, L + 300, s.w, k.e)); return k.b; },
    montage: () => [["Poteaux + solives", ["Poteau", "Solive de rive"]], ["Plancher", ["Plancher"]], ["Murets", ["Muret"]], ["Toit", ["Toit"]]],
    autresFourn: () => [["Feutre bitumé / shingle (toit)", "surface + 10 %"], ["Échelle ou marches (si plancher > 50 cm)", "1"], ["Garde-corps (si plancher > 60 cm)", "obligatoire"]],
    quinc: () => [["Vis inox 5×70", 80], ["Vis inox 5×50", 150], ["Platines de poteau", 4]],
    etapes: quickEt(["Au-dessus de 60 cm de plancher : garde-corps de 1 m minimum, barreaux espacés de moins de 11 cm.", "Poteaux sur platines ou plots béton, plancher de niveau.", "Murets en lames, une façade laissée ouverte (entrée).", "Toit incliné vers l'arrière, recouvert de shingle.", "Poncer soigneusement (échardes), arêtes arrondies, vis noyées."]),
  });
  add("learning_tower", {
    titre: "Tour d'observation (Montessori)", cat: "Enfants", mots: "montessori enfant cuisine marchepied tour apprentissage",
    resume: "Marchepied sécurisé à hauteur de plan de travail, plateforme réglable.",
    params: [DIM("H", "Hauteur totale", 850, 1000, 900), DIM("L", "Largeur", 400, 500, 450), pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { H, L } = p, e = k.pe, P = 450; k.pa("Côté", 0, 0, 0, e, P, H); k.pa("Côté", L - e, 0, 0, e, P, H);
      k.pa("Plateforme (réglable)", e, 50, 400, L - 2 * e, P - 100, e); k.pa("Marche", e, 0, 200, L - 2 * e, 200, e); k.ta("Barre de sécurité", e, 0, H - 45, L - 2 * e, 30, 30); k.ta("Barre de sécurité", e, P - 30, H - 45, L - 2 * e, 30, 30); k.ta("Barre de sécurité", e, P - 30, 700, L - 2 * e, 30, 30); k.pa("Entretoise basse", e, P - e, 0, L - 2 * e, e, 150); return k.b; },
    montage: () => [["Côtés + entretoise basse", ["Côté", "Entretoise basse"]], ["Marche et plateforme", ["Marche", "Plateforme (réglable)"]], ["Barres de sécurité", ["Barre de sécurité"]]],
    quinc: () => [["Vis 4×50 + colle", 30], ["Tasseaux supports de plateforme (2 hauteurs)", 4], ["Patins antidérapants", 4]],
    etapes: quickEt(["Côtés découpés dans le contreplaqué (forme en A possible pour plus de stabilité : base plus large que le haut).", "Plateforme sur tasseaux, à 2–3 hauteurs selon l'âge (la table de l'enfant arrive à hauteur de nombril).", "Barres de sécurité sur 3 côtés ; aucune ouverture entre 9 et 23 cm (risque de coincement de tête).", "Poncer tout, arrondir les arêtes, finition sans solvant."]),
  });
  add("chaise_simple", {
    titre: "Chaise en bois simple", cat: "Maison", mots: "chaise siege cuisine salle a manger",
    resume: "Chaise droite : assise en lames, 4 pieds, dossier à 2 lames.",
    params: [DIM("H", "Hauteur d'assise", 420, 480, 450), DIM("C", "Largeur d'assise", 380, 460, 420), pBois("pin", BOIS_ALL), pPlat("jointif"), pAj()],
    build(p) { const k = K(p), { H, C } = p, hp = H - k.e; k.plateau("Assise", 0, 0, hp, C, C);
      legs4(C, C, 10, 45).forEach(([x, y]) => k.ta(y > C / 2 ? "Pied arrière / montant de dossier" : "Pied avant", x, y, 0, 45, 45, y > C / 2 ? hp + 420 : hp)); cadre(k, "Ceinture", C, C, 10, 45, hp - 70, 70, false); cadre(k, "Barreau bas", C, C, 10, 45, 150, 25, false);
      [hp + 180, hp + 330].forEach((z) => k.pl("Lame de dossier", 55, C - 10 - k.e, z, C - 110, k.e, 80)); return k.b; },
    montage: () => [["Pieds + ceinture", ["Pied avant", "Pied arrière / montant de dossier", "Ceinture"]], ["Barreaux bas", ["Barreau bas"]], ["Assise", ["Assise"]], ["Dossier", ["Lame de dossier"]]],
    quinc: () => [["Tourillons Ø10 + colle (assemblages)", 24], ["Vis 4×40 (assise)", 8]],
    etapes: quickEt(["Le dessin montre un dossier droit : incliner les montants de 5–8° (coupe en biais) pour le confort.", "Une chaise subit de gros efforts : assemblages tourillonnés et collés, pas seulement vissés.", "Coller le cadre arrière et le cadre avant, puis les relier ; vérifier qu'elle ne boite pas.", "Assise en lames collées, arêtes arrondies."]),
  });
  add("lit_cabane", {
    titre: "Lit cabane enfant (Montessori)", cat: "Enfants", mots: "lit cabane maison montessori enfant",
    resume: "Ossature de maisonnette autour d'un matelas au sol.",
    params: [DIM("Lm", "Longueur du matelas", 1400, 2000, 1900), DIM("lm", "Largeur du matelas", 700, 1400, 900), DIM("H", "Hauteur du faîtage", 1300, 1800, 1600), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { Lm, lm, H } = p, w = 45, L = Lm + 2 * w + 20, l = lm + 2 * w + 20;
      legs4(L, l, 0, w).forEach(([x, y]) => k.ta("Montant", x, y, 0, w, w, H - 400)); [0, L - w].forEach((x) => k.ta("Poinçon (pignon)", x, R(l / 2 - w / 2), H - 400, w, w, 400));
      k.ta("Faîtage", 0, R(l / 2 - w / 2), H - w, L, w, w); [0, l - w].forEach((y) => { k.ta("Lisse haute", w, y, H - 400 - w, L - 2 * w, w, w); k.ta("Cadre de lit", w, y, 0, L - 2 * w, w, 90); }); [0, L - w].forEach((x) => k.ta("Cadre de lit", x, w, 0, w, l - 2 * w, 90));
      [0, L - w].forEach((x) => k.ta("Arbalétrier (incliné en vrai)", x, 0, H - 400, w, l, w)); return k.b; },
    montage: () => [["Cadre de lit au sol", ["Cadre de lit"]], ["Montants", ["Montant"]], ["Lisses + pignons", ["Lisse haute", "Poinçon (pignon)", "Arbalétrier (incliné en vrai)"]], ["Faîtage", ["Faîtage"]]],
    quinc: () => [["Vis 6×80 ou tiges filetées M8 + écrous borgnes", 24], ["Équerres", 8], ["Vis 5×50", 40]],
    etapes: quickEt(["Pignons assemblés à plat (2 montants + 2 arbalétriers + poinçon), puis relevés.", "Relier par les lisses hautes et le faîtage, le cadre de lit au sol.", "Poncer très soigneusement, aucune vis apparente côté enfant ; peinture/vernis jouet (norme EN 71-3)."]),
  });
  add("arbre_chat", {
    titre: "Arbre à chat", cat: "Animaux", mots: "chat griffoir jeu",
    resume: "Poteau central avec griffoir en corde de sisal et 3 plateformes.",
    params: [DIM("H", "Hauteur", 800, 1800, 1300), DIM("B", "Côté du socle", 450, 700, 550), pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { H, B } = p, e = k.pe; k.pa("Socle", 0, 0, 0, B, B, e); k.ca("Poteau (griffoir)", R(B / 2 - 35), R(B / 2 - 35), e, 70, 70, H - 2 * e);
      const c0 = R(B / 2 - 35); [R(H * 0.4), R(H * 0.7)].forEach((z, i) => { if (i) { k.pa("Plateforme", c0 + 70, c0 - 140, z, 330, 350, e); k.pl("Console sous plateforme", c0 + 70, c0 + 35 - k.e / 2, z - 120, 250, k.e, 120); } else { k.pa("Plateforme", c0 - 330, c0 - 140, z, 330, 350, e); k.pl("Console sous plateforme", c0 - 250, c0 + 35 - k.e / 2, z - 120, 250, k.e, 120); } }); k.pa("Plateforme haute", R(B / 2 - 200), R(B / 2 - 200), H - e, 400, 400, e); return k.b; },
    montage: () => [["Socle + poteau", ["Socle", "Poteau (griffoir)"]], ["Consoles + plateformes", ["Console sous plateforme", "Plateforme", "Plateforme haute"]]],
    autresFourn: (p) => [["Corde de sisal Ø8–10", `${Math.ceil(p.H / 1000 * 25)} m`], ["Moquette / chutes de tapis", "1 m²"]],
    quinc: () => [["Vis 6×100 (socle → poteau)", 4], ["Équerres renforcées", 6], ["Agrafes + colle chaude (sisal)", 1]],
    etapes: quickEt(["Socle large et lourd (ou fixé au mur au-delà de 1,2 m) : le chat saute dessus.", "Visser le poteau par-dessous le socle, équerres.", "Enrouler la corde de sisal serrée (colle chaude + agrafes aux extrémités).", "Plateformes recouvertes de moquette."]),
  });
  add("mangeoire_oiseaux", {
    titre: "Mangeoire à oiseaux sur poteau", cat: "Animaux", ext: true, mots: "oiseaux graines hiver jardin",
    resume: "Plateau à rebords avec toit à 2 pans, sur poteau.",
    params: [DIM("L", "Longueur du plateau", 250, 500, 350), DIM("Hp", "Hauteur du poteau", 1200, 1800, 1500), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, Hp } = p; k.ca("Poteau", R(L / 2 - 35), R(L / 2 - 35), 0, 70, 70, Hp); k.pl("Plateau", 0, 0, Hp, L, L, k.e);
      [0, L - 20].forEach((y) => k.pl("Rebord", 0, y, Hp + k.e, L, 20, 30)); [0, L - 30].forEach((x) => k.ta("Montant de toit", x, R(L / 2 - 15), Hp + k.e, 30, 30, 220)); k.pl("Toit", -40, -40, Hp + k.e + 220, L + 80, L + 80, k.e); return k.b; },
    montage: () => [["Poteau", ["Poteau"]], ["Plateau + rebords", ["Plateau", "Rebord"]], ["Toit", ["Montant de toit", "Toit"]]],
    quinc: () => [["Vis inox 4×40", 16], ["Pique à sceller ou platine", 1]],
    etapes: quickEt(["Placer hors de portée des chats (1,5 m, loin des buissons).", "Percer quelques trous dans le plateau pour l'eau.", "Nettoyer régulièrement ; nourrir surtout en hiver."]),
  });
  add("cornhole", {
    titre: "Jeu de cornhole (paire de planches)", cat: "Jeux", mots: "jeu exterieur sacs lancer apero",
    resume: "2 planches inclinées 1200×600 percées d'un trou Ø150, sur pieds rabattables.",
    params: [pPan("CP18"), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), e = k.pe; [0, 800].forEach((x) => { k.pa("Plateau (trou Ø152)", x, 0, 300, 610, 1220, e); k.pl("Cadre long", x, 0, 230, k.e, 1220, 70); k.pl("Cadre long", x + 610 - k.e, 0, 230, k.e, 1220, 70); k.pl("Cadre court", x + k.e, 0, 230, 610 - 2 * k.e, k.e, 70); k.pl("Cadre court", x + k.e, 1220 - k.e, 230, 610 - 2 * k.e, k.e, 70); k.ta("Pied rabattable", x + k.e, 1100, 0, 45, 45, 230); k.ta("Pied rabattable", x + 610 - k.e - 45, 1100, 0, 45, 45, 230); }); return k.b; },
    montage: () => [["Cadres", ["Cadre long", "Cadre court"]], ["Plateaux", ["Plateau (trou Ø152)"]], ["Pieds", ["Pied rabattable"]]],
    autresFourn: () => [["Sacs de cornhole (lot de 8)", "1"], ["Peinture / pochoirs", "au choix"]],
    quinc: () => [["Boulons M8 + écrous papillon (pieds)", 4], ["Vis 4×40", 40], ["Scie cloche Ø152 ou sauteuse", 1]],
    etapes: quickEt(["Dimensions officielles : plateau 1220×610, trou Ø152 centré à 230 mm du haut, haut à 300 mm du sol, bas à ≈ 75 mm.", "Cadre vissé sous le plateau, pieds boulonnés pour se replier.", "Poncer lisse, vernis glissant (les sacs doivent glisser)."]),
  });
  add("jenga_geant", {
    titre: "Jeu de tour géante (blocs)", cat: "Jeux", mots: "jeu jenga blocs tour exterieur fete",
    resume: "54 blocs refendus dans des planches, pour une tour de 70 cm à plus d'1 m.",
    params: [DIM("bl", "Longueur des blocs", 150, 300, 225), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), bl = p.bl, bw = R(bl / 3); for (let r = 0; r < 18; r++) for (let i = 0; i < 3; i++) { if (r % 2) k.pl("Bloc", i * bw, 0, r * k.e, bw - 1, bl, k.e); else k.pl("Bloc", 0, i * bw, r * k.e, bl, bw - 1, k.e); } return k.b; },
    montage: () => [["Blocs (débités, poncés)", ["Bloc"]]],
    quinc: () => [["Abrasifs 120/180 (ponçage de toutes les faces)", 1], ["Sac de rangement", 1]],
    etapes: (p) => [`Refendre les planches à ${R(p.bl / 3)} mm de large, puis tronçonner à ${p.bl} mm (butée sur la scie à onglets pour des blocs identiques).`, "Poncer toutes les faces et casser les arêtes : les blocs doivent glisser.", "Pas de vernis brillant (colle) : huile légère ou brut."],
  });
  add("etabli_mural", {
    titre: "Établi mural rabattable", cat: "Atelier", mots: "etabli pliant mural petit garage gain de place",
    resume: "Plateau sur charnières fixé à un tasseau mural, 2 jambes de force repliables.",
    params: [DIM("L", "Longueur", 800, 1800, 1200), DIM("P", "Profondeur", 400, 700, 500), DIM("H", "Hauteur de travail", 850, 950, 900), pPan("CP18"), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { L, P, H } = p, e = k.pe; k.ca("Lisse murale", 0, 0, H - 70 - e, L, 70, 70); k.pa("Plateau rabattable", 0, 70, H - e, L, P, e); k.pa("Plateau rabattable", 0, 70, H - 2 * e, L, P, e);
      [80, L - 125].forEach((x) => { k.ta("Jambe (repliable)", x, 70 + P - 100, 0, 45, 45, H - 2 * e); }); k.ta("Traverse de jambes", 125, 70 + P - 100, 300, L - 250, 45, 45); return k.b; },
    montage: () => [["Lisse murale (fixée dans le mur)", ["Lisse murale"]], ["Plateau sur charnières", ["Plateau rabattable"]], ["Jambes", ["Jambe (repliable)", "Traverse de jambes"]]],
    quinc: () => [["Charnières piano 1 m ou 3 charnières fortes", 3], ["Tire-fonds 8×100 + chevilles", 6], ["Charnières de jambes", 2], ["Loquet de maintien (plié)", 1]],
    etapes: quickEt(["Fixer la lisse dans un mur plein, bien de niveau (tire-fonds).", "Plateau contrecollé (2 × 18 mm) sur charnières.", "Jambes articulées en haut : elles se replient sous le plateau ; verrou en position repliée."]),
  });
  // =============== 8. SÉRIE 3 : configurations supplémentaires ===============
  [
    ["casier_bouteilles", { titre: "Casier à bouteilles (cases)", cat: "Rangement", mots: "vin cave bouteilles casier", resume: "Meuble à cases carrées pour bouteilles couchées.", p: { L: [400, 1200, 700], H: [400, 1500, 900], P: [250, 350, 300], sep: [2, 8, 4], n: [2, 8, 4] }, fix: { socle: "aucun", ouvert: true } }],
    ["meuble_langer", { titre: "Commode à langer", cat: "Enfants", mots: "bebe langer change", resume: "Commode à tiroirs avec plateau à rebords pour le matelas à langer.", p: { L: [800, 1100, 900], H: [850, 950, 900], P: [500, 600, 550], tir: [2, 4, 3] }, fix: { tirPlein: true, socle: "pieds", hs: 100 }, quinc: [["Rebords de sécurité 100 mm (3 côtés du plateau)", 3], ["Matelas à langer", 1]], etapes: ["Rebords de 100 mm minimum sur 3 côtés du dessus ; fixer le meuble au mur ; ne jamais laisser l'enfant seul."] }],
    ["armoire_pharmacie", { titre: "Armoire à pharmacie murale", cat: "Maison", mots: "salle de bain medicaments mural", resume: "Petit meuble mural à porte et tablettes.", p: { L: [300, 600, 400], H: [400, 800, 550], P: [120, 200, 150], n: [1, 4, 2], por: [1, 2, 1] }, fix: { mural: true, socle: "aucun" }, quinc: [["Serrure ou loquet de sécurité enfant", 1]] }],
    ["cache_machine", { titre: "Meuble de buanderie (au-dessus du lave-linge)", cat: "Rangement", mots: "buanderie lave-linge seche-linge machine", resume: "Grand caisson ouvert en bas pour la machine, tablettes en haut.", p: { L: [650, 1400, 700], H: [1700, 2200, 2000], P: [600, 700, 650], n: [1, 3, 2] }, fix: { ouvert: true, socle: "aucun" }, etapes: ["Laisser 850 mm libres sous la première tablette pour la machine (et 20 mm de jeu de chaque côté)."] }],
    ["bahut_haut", { titre: "Bahut haut à portes", cat: "Rangement", mots: "rangement salon portes haut", resume: "Meuble haut à 2 portes, tablettes intérieures.", p: { L: [700, 1200, 900], H: [1200, 1900, 1600], P: [380, 550, 450], por: [1, 3, 2], n: [2, 5, 3] }, fix: { socle: "pieds", hs: 120 } }],
    ["coffre_jardin", { titre: "Coffre de jardin (coussins)", cat: "Jardin", mots: "coussins jardin rangement exterieur coffre", resume: "Grand coffre extérieur à couvercle sur vérins, aéré.", p: { L: [1000, 1600, 1300], H: [500, 800, 650], P: [500, 800, 600] }, fix: { socle: "pieds", hs: 60, ouvert: true }, ext: true, pan: "lames", quinc: [["Vérins à gaz de couvercle", 2], ["Charnières inox", 3]] }],
    ["etabli_tiroirs", { titre: "Établi à tiroirs", cat: "Atelier", mots: "etabli rangement outils tiroirs", resume: "Caisson à tiroirs sous un plateau épais débordant.", p: { L: [1200, 2000, 1500], H: [850, 950, 900], P: [550, 750, 650], tir: [2, 4, 3], sep: [1, 2, 1], n: [0, 1, 1] }, fix: { plateau: true, socle: "plinthe", hs: 80, tirCol: "all" } }],
    ["meuble_cuisine_ext", { titre: "Cuisine d'extérieur / plan barbecue", cat: "Jardin", mots: "cuisine exterieure barbecue plancha plan de travail", resume: "Caisson extérieur à portes et plan de travail débordant (plancha posée dessus).", p: { L: [1000, 2400, 1600], H: [850, 950, 900], P: [550, 700, 600], por: [1, 4, 2], sep: [0, 2, 1], n: [0, 1, 1] }, fix: { plateau: true, socle: "pieds", hs: 100 }, ext: true, pan: "lames", etapes: ["Jamais de bois en contact direct avec une source de chaleur : plaque de protection inox/céramique sous la plancha, 30 cm de distance pour un barbecue."] }],
  ].forEach(([id, cfg]) => add(id, caisson(cfg)));
  [
    ["bureau_debout", { titre: "Bureau debout / poste haut", cat: "Maison", mots: "bureau debout assis-debout ergonomie", resume: "Bureau haut (travail debout) avec voile de fond.", p: { L: [800, 1600, 1200], l: [500, 800, 600], H: [950, 1150, 1050] }, fix: { voile: true, repose: true } }],
    ["table_cuisine", { titre: "Table de cuisine avec tablette", cat: "Maison", mots: "cuisine petite table repas", resume: "Table compacte avec tablette basse de rangement.", p: { L: [800, 1400, 1100], l: [600, 800, 700], H: [720, 780, 750] }, fix: { tablette: true } }],
    ["bar_exterieur", { titre: "Bar / comptoir d'extérieur", cat: "Jardin", mots: "bar comptoir exterieur haut apero terrasse", resume: "Table haute d'extérieur avec repose-pieds.", p: { L: [1000, 2400, 1600], l: [400, 700, 500], H: [1000, 1150, 1080] }, fix: { repose: true }, ext: true }],
    ["support_cuve", { titre: "Support de récupérateur d'eau", cat: "Jardin", mots: "cuve recuperateur eau pluie support surelever", resume: "Plateforme très robuste pour surélever une cuve (passage de l'arrosoir).", p: { L: [500, 1200, 700], l: [500, 1200, 700], H: [300, 600, 450] }, fix: { tablette: false }, ext: true, charge: "lourde", etapes: ["Une cuve de 300 L pèse 300 kg pleine : poteaux 70×70, plateau sans jour, sol stable (dalles), et fixer la cuve au mur."] }],
  ].forEach(([id, cfg]) => add(id, table(cfg)));
  [
    ["etagere_cases_murale", { titre: "Étagère murale à cases", cat: "Rangement", mots: "mural cases deco salon", resume: "Étagère légère à fixer au mur, 3 à 5 niveaux.", p: { L: [400, 1200, 800], H: [400, 1200, 800], P: [150, 300, 200], n: [2, 5, 3] }, charge: "legere" }],
    ["bibliotheque_basse", { titre: "Bibliothèque basse ouverte", cat: "Rangement", mots: "livres bas enfant salon", resume: "Étagère basse à 2–3 niveaux pour livres ou bacs.", p: { L: [600, 1600, 1000], H: [500, 1000, 800], P: [250, 400, 300], n: [2, 4, 3] } }],
    ["serre_etagere", { titre: "Étagère de semis / mini-serre", cat: "Jardin", mots: "semis plants serre balcon", resume: "Étagère étroite à housse plastique pour semis.", p: { L: [500, 1200, 700], H: [1000, 1800, 1500], P: [300, 500, 350], n: [3, 6, 4] }, ext: true, quinc: [["Housse plastique transparente (mini-serre)", 1]] }],
  ].forEach(([id, cfg]) => add(id, etagere(cfg)));
  [
    ["toilette_seche", { titre: "Toilettes sèches (meuble)", cat: "Maison", mots: "toilettes seches wc compost sciure seau", resume: "Caisson à abattant WC, seau 20 L amovible, bac à sciure séparé.", p: { L: [400, 600, 450], P: [450, 600, 500], H: [400, 480, 440] }, fix: { couvercle: "charniere" }, pan: "CP18", quinc: [["Abattant WC standard (lunette + couvercle)", 1], ["Seau inox ou plastique alimentaire 20 L avec couvercle", 2], ["Charnières (dessus relevable pour sortir le seau)", 2], ["Bac + pelle à sciure (copeaux / sciure non traitée)", 1]], etapes: ["Découper le trou du dessus au gabarit de l'abattant (environ 230 × 280 mm), centré sur le seau.", "Le dessus se relève sur charnières pour sortir le seau ; caler le seau à 5 mm sous la lunette.", "Finition lessivable (vernis ou peinture de sol) à l'intérieur comme à l'extérieur.", "Usage : une poignée de sciure après chaque passage ; vider le seau au composteur dédié (maturation 12–18 mois avant usage au jardin d'ornement)."] }],
    ["coffre_sciure", { titre: "Coffre à sciure (toilettes sèches)", cat: "Maison", mots: "toilettes seches sciure copeaux", resume: "Petit coffre à couvercle à côté des toilettes sèches.", p: { L: [250, 450, 350], P: [250, 450, 350], H: [350, 480, 440] }, fix: { couvercle: "charniere" } }],
    ["range_couverts", { titre: "Range-couverts de tiroir", cat: "Petits objets", mots: "cuisine couverts tiroir organisateur", resume: "Plateau à cloisons pour tiroir de cuisine.", p: { L: [250, 600, 400], P: [250, 500, 400], H: [40, 80, 50], nc: [2, 6, 4] }, fix: { e: 10 } }],
    ["tiroir_sous_lit", { titre: "Tiroir sous lit à roulettes", cat: "Rangement", mots: "sous le lit rangement roulettes", resume: "Grand bac bas à roulettes pour glisser sous un lit.", p: { L: [600, 1400, 900], P: [400, 800, 600], H: [100, 200, 150] }, pan: "CP18", quinc: [["Roulettes Ø30–40 basses", 4], ["Poignée", 1]] }],
    ["jardiniere_murale", { titre: "Jardinière murale / de balcon", cat: "Jardin", mots: "fleurs balcon rambarde mural aromatiques", resume: "Bac étroit à accrocher au mur ou à la rambarde.", p: { L: [400, 1200, 800], P: [150, 250, 180], H: [150, 250, 180] }, fix: { fond: "lattes" }, ext: true, quinc: [["Supports de jardinière / crochets de rambarde", 2], ["Film à excroissances", 1]] }],
    ["bac_jouets", { titre: "Bac à jouets à roulettes", cat: "Enfants", mots: "jouets bac roulettes enfant", resume: "Caisse ouverte à roulettes avec poignées.", p: { L: [400, 800, 600], P: [300, 500, 400], H: [200, 400, 300] }, fix: { poignee: "cotes" }, quinc: [["Roulettes Ø40", 4]] }],
    ["compost_cuisine", { titre: "Seau à compost de cuisine", cat: "Petits objets", mots: "compost cuisine epluchures bio dechets", resume: "Petit caisson à couvercle pour un seau de 5–8 L.", p: { L: [200, 350, 250], P: [200, 350, 250], H: [250, 400, 300] }, fix: { couvercle: "charniere" } }],
  ].forEach(([id, cfg]) => add(id, boite(cfg)));
  [
    ["horloge", { titre: "Horloge murale en bois", cat: "Petits objets", mots: "horloge pendule deco mural", resume: "Panneau carré en planches collées avec mouvement à quartz.", p: { l: [250, 600, 350], H: [250, 600, 350], b: [20, 40, 25] }, fix: { fond: "lames" }, quinc: () => [["Mouvement d'horloge à quartz + aiguilles", 1]], etapes: ["Percer Ø8 au centre pour l'axe du mouvement ; chambrer à l'arrière si le panneau dépasse l'épaisseur prévue."] }],
    ["treillis", { titre: "Treillis / support de grimpantes", cat: "Jardin", mots: "treillage grimpantes rosier clematite vigne", resume: "Cadre avec lattes croisées pour plantes grimpantes.", p: { l: [500, 1500, 900], H: [800, 2000, 1500], b: [40, 70, 45] }, fix: { fond: "lames" }, bois: "douglas", etapes: ["En vrai, poser les lattes en croisillon (horizontales + verticales, ou à 45°) espacées de 100–150 mm."] }],
  ].forEach(([id, cfg]) => add(id, cadreM(cfg)));
  [
    ["porte_chapeaux", { titre: "Porte-chapeaux / patère d'entrée", cat: "Rangement", mots: "entree chapeaux casquettes", resume: "Planche murale à patères et tablette haute.", p: { L: [400, 1200, 700], nb: [3, 8, 5] }, lab: { nb: "Patères" }, fix: { tablette: 200, consoles: true }, quinc: (p) => [["Patères", p.nb]] }],
    ["range_outils_jardin", { titre: "Range-outils de jardin mural", cat: "Jardin", mots: "rateau pelle outils garage mural", resume: "Planche murale à chevilles/bras pour pelles, râteaux, balais.", p: { L: [600, 2000, 1200], H: [145, 300, 145], nb: [3, 10, 6] }, lab: { nb: "Supports" }, fix: { bras: 120, brasNom: "Cheville / bras porte-outil" }, bois: "pin" }],
    ["support_guitare", { titre: "Support mural guitare / instruments", cat: "Petits objets", mots: "guitare instrument musique mural", resume: "Planche murale avec bras garnis de feutrine.", p: { L: [150, 1200, 200], nb: [1, 5, 1] }, lab: { nb: "Supports" }, fix: { bras: 100, brasNom: "Bras feutrés" }, bois: "chene", quinc: () => [["Feutrine adhésive", 1]] }],
    ["bar_mural", { titre: "Bar mural rabattable / tablette repas", cat: "Maison", mots: "petit espace studio rabattable comptoir", resume: "Tablette murale sur consoles (consoles rabattables du commerce en option).", p: { L: [600, 1600, 1000] }, fix: { tablette: 350, consoles: true }, quinc: () => [["Consoles rabattables à verrouillage (option)", 2]] }],
  ].forEach(([id, cfg]) => add(id, murale(cfg)));

  // ---- modèles spécifiques ----
  add("composteur_3bacs", {
    titre: "Composteur 3 bacs (lames amovibles)", cat: "Jardin", ext: true, mots: "compost composteur jardin dechets verts toilettes seches",
    resume: "3 compartiments côte à côte, lames avant amovibles glissées entre tasseaux, couvercles.",
    params: [DIM("C", "Côté d'un bac", 600, 1200, 900), DIM("H", "Hauteur", 600, 1200, 900), NB("nb", "Nombre de bacs", 1, 4, 3), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { C: Cc, H, nb } = p, c = 70, L = nb * Cc + c;
      for (let i = 0; i <= nb; i++) { const x = i * Cc; k.ca("Poteau", x, 0, 0, c, c, H); k.ca("Poteau", x, Cc - c, 0, c, c, H); }
      for (let z = 0; z + k.w <= H; z += k.w + 15) { k.pl("Lame arrière", 0, Cc, z, L, k.e, k.w); for (let i = 0; i <= nb; i++) k.pl("Lame de séparation", i * Cc + R(c / 2 - k.e / 2), c, z, k.e, Cc - 2 * c, k.w); for (let i = 0; i < nb; i++) k.pl("Lame avant amovible", i * Cc + c, -k.e, z, Cc - c, k.e, k.w); }
      for (let i = 0; i < nb; i++) k.pl("Couvercle (lames sur cadre)", i * Cc, -30, H, Cc + c, Cc + 60, k.e); return k.b; },
    montage: () => [["Poteaux", ["Poteau"]], ["Fond et séparations", ["Lame arrière", "Lame de séparation"]], ["Lames avant (glissées)", ["Lame avant amovible"]], ["Couvercles", ["Couvercle (lames sur cadre)"]]],
    quinc: () => [["Vis inox 5×50", 120], ["Tasseaux guides 20×30 pour les lames avant", "2 par bac"]],
    etapes: quickEt(["Planter ou poser les poteaux sur dalles, sans fond (contact avec le sol pour les vers).", "Visser les lames arrière et de séparation avec 15 mm de jour (aération).", "Lames avant glissées entre 2 tasseaux guides : on les retire pour retourner ou vider.", "Bac 1 : apport, bac 2 : maturation, bac 3 : compost mûr. Pour les toilettes sèches, un composteur dédié avec 12–18 mois de maturation."]),
  });
  add("cabanon", {
    titre: "Cabanon (toilettes sèches extérieures / abri)", cat: "Jardin", ext: true, mots: "cabane abri jardin toilettes seches exterieures cabanon",
    resume: "Ossature en tasseaux, bardage, toit mono-pente, porte ; plancher surélevé.",
    params: [DIM("L", "Largeur", 900, 2000, 1100), DIM("P", "Profondeur", 900, 2000, 1200), DIM("H", "Hauteur (côté bas)", 1900, 2200, 2000), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H } = p, w = 45, z0 = 150, Hh = H + 250;
      legs4(L, P, 0, 70).forEach(([x, y]) => k.ca("Plot / poteau bas", x, y, 0, 70, 70, z0 - 45));
      [0, P - w].forEach((y) => k.ta("Solive", 0, y, z0 - 45, L, w, 45)); lattes(P, k.w, 3).forEach((s) => k.pl("Plancher", 0, s.pos, z0, L, s.w, k.e));
      [[0, 0, Hh], [L - w, 0, Hh], [0, P - w, H], [L - w, P - w, H]].forEach(([x, y, h]) => k.ta("Montant d'ossature", x, y, z0 + k.e, w, w, h));
      [0, L - w].forEach((x) => k.ta("Montant de porte", x === 0 ? R(L / 2 - 350) : R(L / 2 + 305), 0, z0 + k.e, w, w, 1950));
      for (let z = z0 + k.e; z < z0 + H; z += k.w) { k.pl("Bardage", 0, P, z, L, k.e, k.w); k.pl("Bardage", -k.e, 0, z, k.e, P, k.w); k.pl("Bardage", L, 0, z, k.e, P, k.w); }
      lattes(P + 300, k.w, 0).forEach((s) => k.pl("Toit (voligeage)", -150, -150 + s.pos, z0 + Hh + 20, L + 300, s.w, k.e)); return k.b; },
    montage: () => [["Plots, solives, plancher", ["Plot / poteau bas", "Solive", "Plancher"]], ["Ossature", ["Montant d'ossature", "Montant de porte"]], ["Bardage", ["Bardage"]], ["Toit", ["Toit (voligeage)"]]],
    autresFourn: () => [["Bac acier, tôle ondulée ou shingle (toit)", "surface + 10 %"], ["Porte : cadre + lames (voir Portillon), ou porte isoplane", "1"], ["Grille d'aération haute", "1–2"]],
    quinc: () => [["Vis inox 5×70", 100], ["Vis inox 5×50", 250], ["Paumelles + loquet", "1 jeu"], ["Équerres d'ossature", 12]],
    etapes: quickEt(["Le dessin simplifie la façade : la porte occupe le centre de la face avant (≈ 700 × 1950 mm).", "Plots béton de niveau, solives, plancher.", "Ossature en tasseaux 45×45 (ou 45×70), montants avant plus hauts : pente du toit vers l'arrière ≥ 10 %.", "Bardage horizontal à recouvrement ou à clins, de bas en haut.", "Voligeage + couverture, débord 15 cm. Aération haute obligatoire (toilettes sèches).", "Moins de 5 m² : pas de formalité en général, mais vérifie le PLU de ta commune."]),
  });
  add("lit_superpose", {
    titre: "Lit superposé", cat: "Enfants", mots: "lits superposes enfants chambre echelle",
    resume: "2 couchages superposés sur 4 poteaux, garde-corps et échelle.",
    params: [DIM("Lm", "Longueur du matelas", 1900, 2000, 1900), DIM("lm", "Largeur du matelas", 800, 1000, 900), DIM("H", "Hauteur totale", 1500, 1800, 1650), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { Lm, lm, H } = p, c = 70, L = Lm + 2 * c, l = lm + 2 * c, z1 = 250, z2 = H - 600;
      legs4(L, l, 0, c).forEach(([x, y]) => k.ca("Poteau", x, y, 0, c, c, H));
      [z1, z2].forEach((z, i) => { const n = i ? "haut" : "bas"; [0, l - k.e].forEach((y) => k.pl("Longeron " + n, c, y, z - k.w, Lm, k.e, k.w)); [0, L - k.e].forEach((x) => k.pl("Traverse " + n, x, c, z - k.w, k.e, lm, k.w)); [k.e, l - k.e - 45].forEach((y) => k.ta("Tasseau support " + n, c, y, z - k.w, Lm, 45, 45));
        for (let j = 0; j < 14; j++) k.pl("Latte " + n, c + 10 + j * (Lm - 20 - 70) / 13, k.e, z - k.w + 45, 70, l - 2 * k.e, k.e); });
      [z2 + 150, z2 + 300].forEach((z) => { k.pl("Garde-corps", c, 0, z, Lm - 500, k.e, 100); k.pl("Garde-corps", c, l - k.e, z, Lm, k.e, 100); });
      k.ta("Montant d'échelle", L - c - 450, -60, 0, 45, 45, z2 + 300); k.ta("Montant d'échelle", L - c - 45, -60, 0, 45, 45, z2 + 300);
      for (let z = 250; z < z2; z += 250) k.ta("Barreau d'échelle", L - c - 405, -60, z, 360, 45, 30); return k.b; },
    montage: () => [["Échelles de tête et de pied (poteaux + traverses)", ["Poteau", "Traverse bas", "Traverse haut"]], ["Longerons + tasseaux", ["Longeron bas", "Longeron haut", "Tasseau support bas", "Tasseau support haut"]], ["Lattes", ["Latte bas", "Latte haut"]], ["Garde-corps + échelle", ["Garde-corps", "Montant d'échelle", "Barreau d'échelle"]]],
    quinc: () => [["Ferrures de lit / boulons TRCC M8×120 + écrous", 16], ["Vis 5×60", 60], ["Vis 4×30 (lattes)", 112]],
    etapes: quickEt(["Normes (NF EN 747) : garde-corps ≥ 160 mm au-dessus du matelas, ouverture d'accès 300–400 mm, aucun espace entre 60 et 75 mm (coincement), couchage haut interdit avant 6 ans.", "Assembler les 2 échelles de tête et de pied à plat (boulons, démontable).", "Relier par les longerons, poser tasseaux et lattes (écart ≤ 60 mm).", "Garde-corps sur les 4 côtés en haut, sauf l'accès ; échelle fixée solidement.", "Fixer le lit au mur ; tout poncer et arrondir, vernis jouet (EN 71-3)."]),
  });
  add("portique", {
    titre: "Portique balançoire", cat: "Enfants", ext: true, mots: "balancoire portique jeu jardin agres",
    resume: "Poutre haute sur 2 pieds en A, pour 1 à 2 balançoires.",
    params: [DIM("L", "Longueur de la poutre", 1800, 3500, 2400), DIM("H", "Hauteur sous poutre", 2000, 2500, 2200), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { L, H } = p, c = 70, ec = R(H * 0.55);
      [0, L - c].forEach((x) => { k.ca("Pied (en A en vrai)", x, 0, 0, c, c, H); k.ca("Pied (en A en vrai)", x, ec, 0, c, c, H); k.pl("Traverse de A", x - k.e, c, R(H * 0.45), k.e, ec - c, k.w); });
      k.ca("Poutre", -200, R(ec / 2), H, L + 400, c, c * 2); k.pl("Poutre (moisage)", -200, R(ec / 2) - k.e, H, L + 400, k.e, c * 2); return k.b; },
    montage: () => [["Pieds en A + traverses", ["Pied (en A en vrai)", "Traverse de A"]], ["Poutre", ["Poutre", "Poutre (moisage)"]]],
    autresFourn: () => [["Poutre 90×140 ou 2 bastaings moisés (au lieu du carrelet)", "1"], ["Ancrages au sol (tire-bouchons ou plots béton)", 4], ["Crochets de balançoire à roulement + balançoires", "1 par place"]],
    quinc: () => [["Tiges filetées M12 + écrous + rondelles", 6], ["Équerres de faîtage pour portique", 2]],
    etapes: quickEt(["Poutre épaisse (90×140 mini ou 2 bastaings moisés) : le carrelet du dessin est symbolique.", "Ancrer les 4 pieds au sol (obligatoire), 2 m de zone libre devant et derrière.", "Vérifier serrages et usure des crochets chaque saison. Norme jeux de jardin : EN 71-8."]),
  });
  add("bain_de_soleil", {
    titre: "Bain de soleil à roulettes", cat: "Jardin", ext: true, mots: "transat chaise longue soleil piscine",
    resume: "Cadre bas à lattes, dossier relevable (dessiné à plat), roues à l'avant.",
    params: [DIM("L", "Longueur", 1800, 2100, 1950), DIM("l", "Largeur", 600, 800, 700), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, l } = p, w = 45, H = 300;
      legs4(L, l, 0, w).forEach(([x, y]) => k.ta("Pied", x, y, 0, w, w, H - k.w));
      [0, l - k.e].forEach((y) => k.pl("Longeron", 0, y, H - k.w, L, k.e, k.w)); [k.e, l - k.e - 45].forEach((y) => k.ta("Tasseau support", 0, y, H - 45, L, 45, 45));
      for (let x = 20; x + 70 <= L; x += 90) k.pl(x < 650 ? "Latte du dossier relevable" : "Latte d'assise", x, k.e, H, 70, l - 2 * k.e, k.e); return k.b; },
    montage: () => [["Pieds + longerons", ["Pied", "Longeron"]], ["Tasseaux", ["Tasseau support"]], ["Lattes", ["Latte d'assise", "Latte du dossier relevable"]]],
    quinc: () => [["Roues Ø150 + axe (avant)", 2], ["Charnières inox (dossier)", 2], ["Crémaillère / béquille de dossier (3 crans)", 1], ["Vis inox 4×40", 80]],
    etapes: quickEt(["Le dossier (≈ 650 mm) est un cadre de lattes séparé, articulé par 2 charnières ; une béquille à crans le règle.", "Roues à l'avant, poignées à l'arrière pour le déplacer.", "Arrondir toutes les arêtes, saturateur."]),
  });
  add("porte_velos_sol", {
    titre: "Range-vélos au sol", cat: "Rangement", ext: true, mots: "velo parking garage range-velos",
    resume: "Râtelier en planches pour 2 à 6 vélos.",
    params: [NB("nb", "Nombre de vélos", 2, 6, 4), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), n = p.nb, L = n * 350; [0, 260].forEach((y) => k.ta("Longeron au sol", 0, y, 0, L, 45, 45));
      for (let i = 0; i <= n; i++) k.pl("Joue de roue", i * 350, 0, 45, k.e, 300, 300); k.pl("Barre haute", 0, 120, 345, L + k.e, k.w, k.e); return k.b; },
    montage: () => [["Longerons au sol", ["Longeron au sol"]], ["Joues (fentes de 60 mm)", ["Joue de roue"]], ["Barre haute", ["Barre haute"]]],
    quinc: () => [["Vis inox 5×60", 40], ["Tire-fonds de fixation au sol (option)", 4]],
    etapes: quickEt(["Espacer les joues pour une fente de 55–65 mm (pneu VTT jusqu'à 2,4\").", "Alterner un vélo sur deux en hauteur si les guidons se touchent.", "Fixer au sol ou au mur pour la stabilité."]),
  });

  // =============== 9. MOBILIER POUR CHATS ===============
  const rond = (D) => `Ø ${D} mm`;
  const sisal = (D, h) => Math.ceil(Math.PI * D * (h / 9) / 1000 * 1.1); // m de corde Ø8–10 enroulée jointive
  add("arbre_chat_flotte", {
    titre: "Arbre à chat en bois flotté / branche", cat: "Animaux", mots: "chat arbre a chat bois flotte branche naturel griffoir plateforme",
    resume: "Tronc ou grosse branche (bois flotté, bouleau…) sur socle lourd, plateformes en quinconce sur consoles, griffoir en sisal.",
    params: [DIM("H", "Hauteur", 900, 1900, 1400), DIM("B", "Côté du socle", 450, 800, 600), NB("np", "Plateformes", 1, 5, 3),
      { id: "tronc", label: "Tronc central", type: "select", options: [["branche", "Branche / bois flotté (Ø 80–150)"], ["carrelet", "Carrelet 70×70 + sisal"]], def: "branche" }, pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { H, B, np } = p, e = k.pe, D = p.tronc === "branche" ? 110 : 70, cx = R(B / 2 - D / 2);
      k.pa("Socle (2 couches)", 0, 0, 0, B, B, e); k.pa("Socle (2 couches)", 0, 0, e, B, B, e);
      if (p.tronc === "branche") k.b.push(C.lib.box("Tronc (branche / bois flotté)", cx, cx, 2 * e, D, D, H - 2 * e, "autre")); else k.ca("Tronc (carrelet sisal)", cx, cx, 2 * e, D, D, H - 2 * e);
      for (let i = 0; i < np; i++) {
        const z = R(2 * e + (i + 1) * (H - 2 * e) / (np + 1)), side = i % 2, x0 = side ? cx + D : cx - 350;
        k.pa("Plateforme", x0, cx - 120, z, 350, D + 240, e);
        k.pl("Console sous plateforme", side ? cx + D : cx - 250, R(B / 2 - k.e / 2), z - 120, 250, k.e, 120);
      }
      k.pa("Plateforme haute (cuvette)", cx - 150, cx - 150, H, D + 300, D + 300, e);
      [[cx - 150, cx - 150, D + 300, 15], [cx - 150, cx + D + 135, D + 300, 15]].forEach(([x, y, l, ep]) => k.pl("Rebord de cuvette", x, y, H + e, l, ep, 60));
      return k.b; },
    montage: () => [["Socle contrecollé", ["Socle (2 couches)"]], ["Tronc vissé par dessous", ["Tronc (branche / bois flotté)", "Tronc (carrelet sisal)"]], ["Consoles + plateformes", ["Console sous plateforme", "Plateforme"]], ["Plateforme haute", ["Plateforme haute (cuvette)", "Rebord de cuvette"]]],
    autresFourn: (p) => p.tronc === "branche" ? [["Branche / bois flotté sec et écorcé, Ø 80–150", `${p.H} mm`], ["Corde de sisal Ø8 (partie griffoir, 500 mm)", `${sisal(110, 500)} m`], ["Moquette ou coussins (plateformes)", "1 m²"]] : [["Corde de sisal Ø8 (tout le tronc)", `${sisal(90, p.H)} m`], ["Moquette ou coussins", "1 m²"]],
    quinc: () => [["Tire-fond 10×120 + rondelle (socle → tronc)", 2], ["Vis 6×100 (consoles dans le tronc)", 8], ["Équerres renforcées", 4], ["Colle chaude + agrafes (sisal)", 1], ["Fixation murale anti-basculement (si > 1,2 m)", 1]],
    etapes: quickEt(["Bois flotté : brosser, laver à l'eau claire, faire sécher plusieurs semaines ; pas de branche traitée, résineuse qui suinte, ni d'if ou de laurier-rose (toxiques).", "Recouper la base de la branche bien d'équerre (scie sur gabarit) pour qu'elle tienne d'aplomb.", "Socle contrecollé lourd (2 × 18 mm), tronc fixé par 2 tire-fonds par dessous + colle.", "Plateformes en quinconce tous les 30–40 cm, chacune sur une console vissée dans le tronc : un chat saute à 3–4 kg avec élan, tout doit être rigide.", "Sisal enroulé serré sur 50 cm à hauteur de griffe (colle chaude tous les 5 tours, agrafes aux bouts).", "Au-delà de 1,2 m : fixer au mur. Arrondir les arêtes, pas de vernis à l'intérieur des cuvettes."]),
  });
  add("parcours_chat_mural", {
    titre: "Parcours mural pour chat", cat: "Animaux", mots: "chat mural parcours marches escalier etagere niche pont griffoir",
    resume: "Marches murales en zigzag, plateforme d'arrivée, niche et pont suspendu en option, griffoir mural.",
    params: [DIM("Lw", "Largeur de mur utilisée", 1000, 4000, 2200), DIM("Hw", "Hauteur d'arrivée", 1200, 2300, 1900), NB("nm", "Marches", 3, 10, 5),
      { id: "niche", label: "Niche murale", type: "select", options: [["oui", "Oui"], ["non", "Non"]], def: "oui" }, { id: "pont", label: "Pont suspendu", type: "select", options: [["oui", "Oui"], ["non", "Non"]], def: "oui" }, pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { Lw, Hw, nm } = p, e = k.e, mp = 250, ml = 300;
      const xa = Lw - 600 - (p.pont === "oui" ? 700 : 0);
      for (let i = 0; i < nm; i++) { const x = R(i * (xa - ml) / Math.max(1, nm - 1)), z = R(350 + i * (Hw - 350 - 300) / Math.max(1, nm - 1));
        k.pl("Marche", x, 0, z, ml, mp, e); [x + 30, x + ml - 30 - e].forEach((xc) => k.pl("Console de marche", xc, 0, z - 120, e, 220, 120)); }
      const zt = Hw; k.pl("Plateforme d'arrivée", Lw - 600, 0, zt, 600, 300, e); [Lw - 560, Lw - 40 - e].forEach((xc) => k.pl("Console de plateforme", xc, 0, zt - 150, e, 260, 150));
      k.pl("Rebord", Lw - 600, 300 - 15, zt + e, 600, 15, 60);
      if (p.pont === "oui") { const x0 = Lw - 600 - 700, zp = zt; k.pl("Plateforme de départ du pont", x0 - 300, 0, zp, 300, 300, e); k.pl("Console de plateforme", x0 - 270, 0, zp - 150, e, 260, 150);
        for (let x = x0 + 10; x + 70 <= x0 + 700; x += 90) k.pl("Latte du pont (sur corde)", x, 30, zp - 40, 70, 240, e); }
      if (p.niche === "oui") { const xn = Lw - 500, zn = zt + e; k.pl("Niche – fond", xn, 0, zn, 400, 300, e); k.pl("Niche – côté", xn, 0, zn + e, e, 300, 300); k.pl("Niche – côté", xn + 400 - e, 0, zn + e, e, 300, 300); k.pl("Niche – dessus", xn, 0, zn + 300 + e, 400, 300, e); k.pl("Niche – façade (trou Ø200)", xn + e, 300 - e, zn + e, 400 - 2 * e, e, 300); }
      k.pl("Griffoir mural (sisal)", 0, 0, 0, 300, e, 600);
      return k.b; },
    montage: () => [["Griffoir et consoles (dans les montants / chevilles)", ["Griffoir mural (sisal)", "Console de marche", "Console de plateforme"]], ["Marches", ["Marche"]], ["Plateformes + pont", ["Plateforme d'arrivée", "Rebord", "Plateforme de départ du pont", "Latte du pont (sur corde)"]], ["Niche", ["Niche – fond", "Niche – côté", "Niche – dessus", "Niche – façade (trou Ø200)"]]],
    autresFourn: (p) => [["Moquette / tapis antidérapant collé sur les marches", `${R(p.nm * 0.075 * 10) / 10 + 0.3} m²`], ["Corde de sisal Ø8 ou tapis sisal (griffoir)", "≈ 20 m ou 0,2 m²"]].concat(p.pont === "oui" ? [["Corde chanvre / polypropylène Ø12 (pont)", "4 m"], ["Œillets / pitons à vis Ø8 (accroche du pont)", 4]] : []),
    quinc: (p) => [["Chevilles + vis 6×80 adaptées au mur (2 par console)", (p.nm * 2 + 4) * 2], ["Vis 4×40 (marches sur consoles)", p.nm * 4 + 16], ["Colle à bois", 1]],
    etapes: quickEt(["Repérer les montants (placo) ou utiliser des chevilles adaptées (béton, brique) : chaque marche doit supporter un saut de chat (≈ 15 kg d'impact).", "Écart entre marches : 30–40 cm en hauteur, 25–35 cm en horizontal ; première marche à 35 cm du sol.", "Consoles vissées au mur, marches collées-vissées dessus, moquette antidérapante collée.", "Pont : lattes percées aux 2 bouts, enfilées sur 2 cordes avec un nœud entre chaque latte, cordes tendues sur pitons entre les 2 plateformes.", "Niche : trou Ø 200 dans la façade (scie cloche ou sauteuse), coussin à l'intérieur.", "Tout essayer à la main (appui fort) avant de laisser le chat monter."]),
  });
  add("nid_corde", {
    titre: "Nid douillet en corde enroulée", cat: "Animaux", mots: "chat nid panier corbeille corde coussin douillet tourne",
    resume: "Fond rond en contreplaqué, armature de tourillons, corde de coton ou jute tressée tout autour ; coussin. Variante tournée possible.",
    params: [DIM("D", "Diamètre", 350, 600, 450), DIM("Hb", "Hauteur du bord", 80, 250, 150), NB("nb", "Montants d'armature", 12, 30, 18), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), { D, Hb, nb } = p, r = D / 2 - 20;
      k.b.push(Object.assign(C.lib.box("Fond rond (contreplaqué 12)", 0, 0, 0, D, D, 12, "panneau"), { stock: undefined }));
      for (let i = 0; i < nb; i++) { const a = 2 * Math.PI * i / nb; k.b.push(C.lib.box("Montant (tourillon Ø8)", R(D / 2 + r * Math.cos(a) - 4), R(D / 2 + r * Math.sin(a) - 4), 12, 8, 8, Hb, "bois")); }
      return k.b; },
    montage: () => [["Fond percé", ["Fond rond (contreplaqué 12)"]], ["Montants plantés et collés", ["Montant (tourillon Ø8)"]]],
    autresFourn: (p) => [["Disque de contreplaqué 12 mm (ou chute découpée à la sauteuse)", rond(p.D)], ["Tourillons Ø8 × 1 m (montants)", `${Math.ceil(p.nb * (p.Hb + 20) / 1000)} barre(s)`], ["Corde coton / jute Ø10–12 (bord tressé)", `${Math.ceil(Math.PI * p.D * (p.Hb / 10) / 1000 * 1.15)} m`], ["Coussin rond", rond(p.D - 40)], ["Feutrine / antidérapant sous le fond", "1"]],
    quinc: () => [["Colle à bois + colle chaude", 1], ["Forêt Ø8", 1]],
    etapes: (p) => [`Tracer le disque Ø ${p.D} au compas (ficelle + crayon), découper à la scie sauteuse, poncer le chant.`, `Tracer un cercle à 20 mm du bord et percer ${p.nb} trous Ø8 à intervalles réguliers (un nombre impair facilite le tressage : ajoute ou enlève un montant).`, `Couper les tourillons à ${p.Hb + 20} mm, les coller dans les trous.`, "Tresser la corde en vannerie : passer devant / derrière les montants, tasser chaque rang ; ou l'enrouler serrée en spirale en la collant à la colle chaude (plus simple).", "Finir le haut par un rang de corde collé qui recouvre le bout des montants ; coussin au fond.", "Variante tournée : sur ton tour (Ø 350 max), une corbeille Ø ≤ 340 se tourne dans un bloc lamellé-collé (planches collées en couches croisées) ; la corde peut alors garnir le bord extérieur."],
  });
  add("maison_chat", {
    titre: "Maison / cube pour chat", cat: "Animaux", mots: "chat maison cube cachette niche dodo",
    resume: "Cube fermé avec ouverture ronde, toit-terrasse avec coussin, empilable.",
    params: [DIM("C", "Côté", 350, 550, 420), pPan("CP18"), pBois("pin", BOIS_INT)],
    build(p) { const k = K(p), C2 = p.C, e = k.pe; k.pa("Fond", 0, 0, 0, C2, C2, e); k.pa("Côté", 0, 0, e, e, C2, C2 - 2 * e); k.pa("Côté", C2 - e, 0, e, e, C2, C2 - 2 * e); k.pa("Dos", e, C2 - e, e, C2 - 2 * e, e, C2 - 2 * e); k.pa("Façade (trou Ø200)", e, 0, e, C2 - 2 * e, e, C2 - 2 * e); k.pa("Toit-terrasse", 0, 0, C2 - e, C2, C2, e); k.pl("Rebord de terrasse", 0, 0, C2, C2, 15, 50); k.pl("Rebord de terrasse", 0, C2 - 15, C2, C2, 15, 50); return k.b; },
    montage: () => [["Fond + côtés + dos", ["Fond", "Côté", "Dos"]], ["Façade percée", ["Façade (trou Ø200)"]], ["Toit-terrasse", ["Toit-terrasse", "Rebord de terrasse"]]],
    autresFourn: () => [["Coussins (intérieur + toit)", 2], ["Moquette / sisal sur un côté (griffoir)", "0,2 m²"]],
    quinc: () => [["Vis 4×40 + colle", 24], ["Scie cloche Ø200 ou sauteuse", 1]],
    etapes: quickEt(["Percer l'entrée Ø 180–200 (un 2e trou Ø 150 à l'arrière permet de fuir : les chats aiment avoir 2 issues).", "Assembler fond, côtés, dos, façade, toit (colle + vis).", "Poncer les bords du trou, coussins ; empiler plusieurs cubes en les vissant entre eux."]),
  });
  add("griffoir_colonne", {
    titre: "Griffoir colonne / griffoir incliné", cat: "Animaux", mots: "chat griffoir sisal griffes poteau",
    resume: "Poteau gainé de sisal sur socle large (vertical) ou planche inclinée.",
    params: [DIM("H", "Hauteur", 400, 1000, 700), DIM("B", "Côté du socle", 300, 500, 400), { id: "forme", label: "Forme", type: "select", options: [["colonne", "Colonne verticale"], ["incline", "Planche inclinée (posée au sol)"]], def: "colonne" }, pPan("CP18"), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { H, B } = p, e = k.pe;
      if (p.forme === "incline") { k.pa("Planche griffoir (sisal)", 0, 0, 0, H, 250, e); k.ta("Cale arrière", H - 45, 0, -0, 45, 250, 200); return k.b; }
      k.pa("Socle", 0, 0, 0, B, B, e); k.ca("Poteau (sisal)", R(B / 2 - 35), R(B / 2 - 35), e, 70, 70, H); k.pa("Plateau haut", R(B / 2 - 125), R(B / 2 - 125), H + e, 250, 250, e); return k.b; },
    montage: () => [["Socle / planche", ["Socle", "Planche griffoir (sisal)"]], ["Poteau / cale", ["Poteau (sisal)", "Cale arrière"]], ["Plateau", ["Plateau haut"]]],
    autresFourn: (p) => [["Corde de sisal Ø8 ou tapis de sisal", p.forme === "incline" ? "0,25 m² de tapis" : `${sisal(90, p.H)} m de corde`]],
    quinc: () => [["Vis 6×100 (socle → poteau)", 2], ["Colle chaude + agrafes", 1]],
    etapes: quickEt(["Un griffoir doit être plus haut que le chat étiré (≈ 70 cm) et ne jamais basculer : socle large et lourd.", "Visser le poteau par dessous le socle.", "Enrouler le sisal serré, colle chaude tous les 5 tours, agrafes aux extrémités.", "Version inclinée : tapis de sisal agrafé sur une planche, cale à l'arrière (pente ≈ 30°)."]),
  });
  add("hamac_chat", {
    titre: "Hamac pour chat sur cadre", cat: "Animaux", mots: "chat hamac couchage dodo",
    resume: "Cadre bas en tasseaux, toile tendue (vieux jean, toile épaisse).",
    params: [DIM("L", "Longueur", 450, 700, 550), DIM("l", "Largeur", 350, 500, 400), DIM("H", "Hauteur", 200, 400, 280), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { L, l, H } = p; legs4(L, l, 0, 45).forEach(([x, y]) => k.ta("Pied", x, y, 0, 45, 45, H)); [0, l - 45].forEach((y) => k.ta("Longeron (toile)", 45, y, H - 45, L - 90, 45, 45)); [0, L - 45].forEach((x) => k.ta("Traverse basse", x, 45, 60, 45, l - 90, 45)); return k.b; },
    montage: () => [["Pieds + traverses basses", ["Pied", "Traverse basse"]], ["Longerons", ["Longeron (toile)"]]],
    autresFourn: (p) => [["Toile épaisse / jean / feutre (double épaisseur cousue)", `${p.L + 100} × ${p.l + 150} mm`]],
    quinc: () => [["Vis 5×70 + colle", 12], ["Agrafes ou vis à rondelles (toile)", 20]],
    etapes: quickEt(["Assembler les 2 côtés (pieds + traverse basse), relier par les longerons.", "Ourler la toile, l'enrouler autour des longerons et agrafer par dessous ; elle doit former un creux de 5–8 cm.", "Arrondir les arêtes."]),
  });
  [["cache_litiere", { titre: "Meuble cache-litière", cat: "Animaux", mots: "chat litiere cache meuble odeur", resume: "Caisson à 2 compartiments : litière (entrée latérale) et rangement (sacs de litière), porte d'accès pour le nettoyage.", p: { L: [800, 1200, 900], H: [500, 750, 600], P: [450, 600, 500], por: [1, 2, 2] }, fix: { socle: "plinthe", hs: 40, sep: 1 }, pan: "MEL18", quinc: [["Grille d'aération", 1], ["Tapis récupérateur de litière", 1]], etapes: ["Découper l'entrée Ø 200 sur le côté du compartiment litière (hauteur du bas du trou ≈ 100 mm).", "Mélaminé ou peinture lessivable à l'intérieur ; percer une aération haute (grille).", "Côté litière : la porte sert seulement au nettoyage du bac."] }],
  ].forEach(([id, cfg]) => add(id, caisson(cfg)));
  add("tablette_fenetre_chat", murale({ titre: "Tablette de fenêtre pour chat", cat: "Animaux", mots: "chat fenetre observatoire rebord", resume: "Tablette fixée sous l'appui de fenêtre sur 2 consoles, coussin.", p: { L: [400, 900, 600] }, fix: { tablette: 300, consoles: true }, quinc: () => [["Coussin / tapis antidérapant", 1]] }));

  // =============== 10. OUTILS, FONDERIE, RÉCUP, AUTONOMIE, JARDIN (paramétriques) ===============
  add("serre_joint_bois", {
    titre: "Serre-joints en bois (à vis / à cales)", cat: "Outils", mots: "serre-joint serre joint presse collage atelier fabriquer outil",
    resume: "Lot de serre-joints maison : 2 mâchoires en bois dur sur une barre, serrage par tige filetée ou par coins.",
    params: [DIM("L", "Ouverture utile", 300, 1500, 600), NB("nb", "Nombre de serre-joints", 1, 10, 4), pBois("chene", ["chene", "pin"])],
    build(p) { const k = K(p), { L, nb } = p; for (let i = 0; i < nb; i++) { const y = i * 120; k.ta("Barre", 0, y, 0, L + 200, 45, 45); k.pl("Mâchoire fixe", 0, y - 20, 45, 60, 85, 120); k.pl("Mâchoire mobile", L / 2, y - 20, 45, 60, 85, 120); } return k.b; },
    montage: () => [["Barres", ["Barre"]], ["Mâchoires", ["Mâchoire fixe", "Mâchoire mobile"]]],
    quinc: (p) => [["Tige filetée M10 + écrou à oreilles / manivelle", p.nb], ["Écrou à frapper M10 (dans la mâchoire fixe)", p.nb], ["Goupilles Ø10 (crans de la mâchoire mobile)", p.nb]],
    etapes: quickEt(["Mâchoires en bois dur (chêne, hêtre) ; percer la barre tous les 50 mm (Ø10) pour régler la mâchoire mobile par goupille.", "Mâchoire fixe : écrou à frapper + tige filetée M10 terminée par un patin pivotant (rondelle + écrou borgne).", "Variante sans vis : 2 tasseaux vissés sur une planche + 2 coins opposés frappés au maillet (presse à coins).", "Cirer la barre (la colle n'accroche pas)."]),
  });
  add("presse_briquettes", {
    titre: "Presse à briquettes papier / carton", cat: "Recyclage", mots: "briquette papier carton combustible recyclage presse buche",
    resume: "Presse à levier : moule perforé (tube PVC percé), pilon, long levier ; transforme papier/carton trempés en briquettes de chauffage.",
    params: [DIM("Ll", "Longueur du levier", 800, 1500, 1100), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { Ll } = p; k.pl("Socle", 0, 0, 0, 500, 300, k.e); k.ca("Montant", 0, 115, k.e, 70, 70, 600); k.pl("Plateau du moule", 100, 50, 250, 300, 200, k.e); k.ta("Levier", 0, 127, 600, Ll, 45, 70); k.ta("Pilon", 220, 130, 300, 45, 40, 300); return k.b; },
    montage: () => [["Socle + montant", ["Socle", "Montant"]], ["Plateau du moule", ["Plateau du moule"]], ["Levier + pilon", ["Levier", "Pilon"]]],
    autresFourn: () => [["Tube PVC Ø100 × 150 mm percé de trous Ø6 (moule)", 1], ["Disque de bois Ø95 (fond amovible du moule)", 1], ["Seau / bac de trempage", 1]],
    quinc: () => [["Boulon M12 × 120 + écrous (axe du levier)", 1], ["Charnière / boulon (pilon articulé)", 1], ["Vis 6×80", 12]],
    etapes: quickEt(["Déchiqueter papier et carton (sans plastique ni papier glacé), faire tremper 2 à 7 jours (pâte), ajouter sciure ou feuilles sèches si besoin.", "Remplir le moule perforé, presser fort au levier : l'eau s'écoule par les trous.", "Démouler (fond amovible), faire sécher 3 à 6 semaines au soleil / sous abri ventilé : la briquette doit être sèche à cœur.", "Une briquette sèche brûle comme une bûche de bois tendre ; pas de papier imprimé couleur en grande quantité (encres)."]),
  });
  add("chassis_fonderie", {
    titre: "Châssis de moulage au sable (fonderie)", cat: "Forge & fonte", mots: "fonderie fonte aluminium moule sable chassis chape drag cope moulage canettes",
    resume: "Paire de châssis (dessous « drag » + dessus « cope ») avec ergots de centrage, et planche de moulage.",
    params: [DIM("L", "Longueur intérieure", 150, 500, 300), DIM("l", "Largeur intérieure", 150, 400, 250), DIM("h", "Hauteur de chaque châssis", 60, 150, 90), pBois("pin", ["pin", "chene", "palette"])],
    build(p) { const k = K(p), { L, l, h } = p, e = k.e; [0, h].forEach((z, i) => { const n = i ? "Châssis dessus (cope)" : "Châssis dessous (drag)"; k.pl(n, 0, 0, z, L + 2 * e, e, h); k.pl(n, 0, l + e, z, L + 2 * e, e, h); k.pl(n, 0, e, z, e, l, h); k.pl(n, L + e, e, z, e, l, h); });
      k.pl("Planche de moulage", -30, -30, -e, L + 2 * e + 60, l + 2 * e + 60, e); [0, L + e].forEach((x) => k.ta("Ergot de centrage", x - 30, R(l / 2), 0, 30, 30, 2 * h)); return k.b; },
    montage: () => [["Planche de moulage", ["Planche de moulage"]], ["Châssis dessous", ["Châssis dessous (drag)"]], ["Châssis dessus + ergots", ["Châssis dessus (cope)", "Ergot de centrage"]]],
    autresFourn: (p) => [["Sable de fonderie vert (sable fin + 8–10 % bentonite, à peine humide) ou sable « petrobond »", `${Math.ceil(p.L * p.l * p.h * 2 / 1e6 * 1.6)} kg`], ["Talc / poudre de démoulage (graphite)", "1"], ["Modèle (objet à reproduire, en bois ou plastique, avec dépouille)", "1"], ["Tuyau / tige Ø20 (descente de coulée et évent)", "2"]],
    quinc: () => [["Vis 4×50", 24], ["Pattes de centrage métal (option, au lieu des ergots bois)", 4]],
    etapes: quickEt(["Rainurer l'intérieur des châssis (traits de scie) pour que le sable accroche.", "Modèle posé sur la planche, châssis dessous retourné par-dessus, talc, sable tamisé puis tassé (pilon), araser, retourner.", "Poser le châssis dessus sur les ergots, talc, planter la descente de coulée et un évent, remplir et tasser.", "Séparer, retirer le modèle et les tiges, creuser le canal d'alimentation, refermer : le moule est prêt.", "Couler l'aluminium d'un seul jet ; démouler après 10–15 min, avec des gants (c'est encore très chaud)."]),
  });
  add("four_solaire", {
    titre: "Four solaire (boîte)", cat: "Autonomie", ext: true, mots: "four solaire cuisson soleil autonomie recup boite",
    resume: "Caisson isolé, intérieur noir, vitre (fenêtre de récup), réflecteur rabattable ; 100–150 °C au soleil.",
    params: [DIM("L", "Largeur", 400, 900, 600), DIM("P", "Profondeur", 400, 800, 500), DIM("H", "Hauteur arrière", 200, 450, 300), pPan("CP18"), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { L, P, H } = p, e = k.pe; k.pa("Fond", 0, 0, 0, L, P, e); k.pa("Face avant (basse)", 0, 0, e, L, e, R(H * 0.6)); k.pa("Face arrière (haute)", 0, P - e, e, L, e, H); k.pa("Côté", 0, e, e, e, P - 2 * e, H); k.pa("Côté", L - e, e, e, e, P - 2 * e, H);
      k.pl("Cadre de vitre", 0, 0, H + e, L, P, 20); k.pa("Réflecteur rabattable (alu)", 0, P, H + e + 20, L, 10, P); return k.b; },
    montage: () => [["Caisson", ["Fond", "Face avant (basse)", "Face arrière (haute)", "Côté"]], ["Vitre", ["Cadre de vitre"]], ["Réflecteur", ["Réflecteur rabattable (alu)"]]],
    autresFourn: (p) => [["Vitre ou fenêtre de récupération (double vitrage idéal)", `${p.L} × ${p.P} mm`], ["Isolant (laine de roche, liège, carton plié) 30–50 mm", "parois + fond"], ["Tôle fine peinte en noir mat haute température (fond intérieur)", `${p.L} × ${p.P} mm`], ["Ruban / feuille d'aluminium pour le réflecteur et les parois intérieures", "2 m²"], ["Thermomètre de four", 1]],
    quinc: () => [["Charnières (réflecteur)", 2], ["Béquille de réglage", 1], ["Joint mousse (vitre)", "3 m"]],
    etapes: quickEt(["Double paroi : caisson intérieur + isolant 30–50 mm + caisson extérieur (le dessin montre le caisson extérieur).", "Fond en tôle noire mate, parois intérieures en aluminium, vitre avec joint.", "Orienter plein sud, réflecteur incliné pour renvoyer la lumière dans la boîte ; casseroles sombres à couvercle.", "Compter 2–4 h pour un plat mijoté ; pas de viande en dessous de 70 °C au cœur."]),
  });
  add("support_panneau_solaire", {
    titre: "Support au sol pour panneaux solaires", cat: "Autonomie", ext: true, mots: "panneau solaire photovoltaique support autonomie inclinaison sol",
    resume: "Châssis bois incliné (30–40°) pour 1 à 4 panneaux posés au sol, lesté ou ancré.",
    params: [NB("nb", "Nombre de panneaux (côte à côte)", 1, 4, 2), DIM("Lp", "Largeur d'un panneau", 1000, 1300, 1135), DIM("Hp", "Hauteur d'un panneau", 1600, 2300, 1720), NB("inc", "Inclinaison (°)", 20, 50, 35), pBois("autoclave", BOIS_EXT)],
    build(p) { const k = K(p), { nb, Lp, Hp, inc } = p, L = nb * Lp + (nb - 1) * 20, hh = R(Hp * Math.sin(inc * Math.PI / 180)), dd = R(Hp * Math.cos(inc * Math.PI / 180));
      const xs = [0].concat(Array.from({ length: nb }, (_, i) => R((i + 1) * L / nb) - 70));
      xs.forEach((x) => { k.ca("Pied avant", x, 0, 0, 70, 70, 300); k.ca("Pied arrière", x, dd - 70, 0, 70, 70, 300 + hh); k.ca("Longrine au sol", x, 0, 0, 70, dd, 70); k.ca("Chevron incliné (en biais en vrai)", x, 0, 300, 70, dd, 70); });
      [370, 370].forEach((z, i) => k.ca("Rail de fixation", 0, i ? dd - 100 : 30, z, L, 70, 45)); k.ca("Rail de fixation", 0, R(dd / 2 - 35), 370, L, 70, 45); return k.b; },
    montage: () => [["Longrines + pieds", ["Longrine au sol", "Pied avant", "Pied arrière"]], ["Chevrons inclinés", ["Chevron incliné (en biais en vrai)"]], ["Rails de fixation", ["Rail de fixation"]]],
    quinc: (p) => [["Brides de fixation panneau (milieu + extrémité)", p.nb * 4], ["Vis inox 6×100", 40], ["Ancrages (pieux ou plots béton) ou lest", 4]],
    etapes: quickEt(["Inclinaison conseillée en France : 30–35° (production annuelle), 60° pour privilégier l'hiver.", "Orienter plein sud, aucune ombre de 9 h à 17 h ; garder 30 cm sous le bas des panneaux (neige, herbe).", "Fixer les panneaux avec les brides du fabricant ; ancrer contre le vent (prise au vent importante).", "Raccordement électrique : par un électricien ou selon la norme (NF C 15-100, onduleur adapté)."]),
  });
  add("chassis_culture", {
    titre: "Châssis de culture (couche froide)", cat: "Jardinage", ext: true, mots: "potager semis chassis serre couche froide printemps jardin",
    resume: "Caisse sans fond avec couvercle vitré incliné (fenêtre de récup ou polycarbonate) pour semer et protéger les plants.",
    params: [DIM("L", "Longueur", 800, 2000, 1200), DIM("P", "Profondeur", 500, 1000, 800), DIM("H", "Hauteur arrière", 250, 500, 350), pBois("douglas", BOIS_EXT)],
    build(p) { const k = K(p), { L, P, H } = p, e = k.e, hf = R(H * 0.6);
      for (let z = 0; z < hf; z += k.w) k.pl("Paroi avant", 0, 0, z, L, e, Math.min(k.w, hf - z)); for (let z = 0; z < H; z += k.w) k.pl("Paroi arrière", 0, P - e, z, L, e, Math.min(k.w, H - z));
      for (let z = 0; z < H; z += k.w) { k.pl("Côté (biais en vrai)", 0, e, z, e, P - 2 * e, Math.min(k.w, H - z)); k.pl("Côté (biais en vrai)", L - e, e, z, e, P - 2 * e, Math.min(k.w, H - z)); }
      [0, L - 45].forEach((x) => k.ta("Tasseau d'angle", x < 1 ? e : L - e - 45, e, 0, 45, 45, H)); k.ta("Cadre du couvercle", 0, 0, H, L, 45, 30); k.ta("Cadre du couvercle", 0, P - 45, H, L, 45, 30); return k.b; },
    montage: () => [["Parois + tasseaux d'angle", ["Paroi avant", "Paroi arrière", "Côté (biais en vrai)", "Tasseau d'angle"]], ["Couvercle", ["Cadre du couvercle"]]],
    autresFourn: (p) => [["Polycarbonate alvéolaire 4–6 mm ou vieille fenêtre", `${p.L} × ${p.P + 50} mm`]],
    quinc: () => [["Charnières inox", 2], ["Crémaillère d'aération / cale à crans", 1], ["Vis inox 5×50", 40]],
    etapes: quickEt(["Orienter le côté bas vers le sud ; le couvercle s'ouvre par l'avant.", "Sans fond : posé sur la terre du potager, ou sur 20 cm de fumier frais en février (« couche chaude » qui chauffe les semis).", "Aérer dès qu'il fait plus de 15 °C dedans (sinon les plants brûlent), refermer le soir."]),
  });

  // =============== BANC MASSIF ===============
  add("banc_massif", {
    titre: "Banc massif (assise d'un seul tenant)", cat: "Maison", mots: "banc massif cuisine plateau epais madrier slab bois brut chene chataignier assise une piece deux pieds",
    resume: "Assise d'une seule pièce épaisse (40 à 150 mm) en bois massif de scierie, sur 2 pieds pleins (ou 4 pieds, ou acier), entretoise à clé.",
    noFix: true,
    params: [DIM("L", "Longueur", 800, 2600, 1600), DIM("P", "Profondeur d'assise", 250, 450, 350), DIM("ea", "Épaisseur de l'assise", 40, 150, 100), DIM("H", "Hauteur d'assise", 400, 480, 450),
      { id: "essence", label: "Essence", type: "select", options: Object.keys(C.ESS).map((k) => [k, C.ESS[k][0]]), def: "chene" },
      { id: "pieds", label: "Pieds", type: "select", options: [["pleins", "2 pieds pleins (même bois, épais)"], ["quatre", "4 pieds (carrelets) chevillés"], ["metal", "2 pieds en U acier"]], def: "pleins" },
      { id: "assemblage", label: "Assemblage", type: "select", options: [["tenon", "Tenons traversants + coins (100 % bois)"], ["tourillons", "Tourillons Ø20 collés"], ["vis", "Boulons / tire-fonds (démontable)"]], def: "tenon" },
      { id: "entretoise", label: "Entretoise entre les pieds", type: "select", options: [["oui", "Oui, à clé (rigidité)"], ["non", "Non"]], def: "oui" }, C.lib.pCharge()],
    build(p) {
      const { L, P: Pp, ea, H } = p, e = C.ESS[p.essence] || C.ESS.chene, hp = H - ea, ins = R(Math.min(250, L * 0.15)), pe = Math.min(ea, 80);
      C.ST.SLAB = { label: `Plateau massif ${e[0].toLowerCase()} ${ea} × ${Pp + 20} (scierie)`, L: Math.max(L + 50, 1500), sec: [Pp + 20, ea], mat: "bois", rayon: "Scierie, négoce bois, récup", prix: R(ea * (Pp + 20) * (L + 50) * e[1] / 1e9) };
      C.ST.SLABP = { label: `Plateau massif ${e[0].toLowerCase()} ${pe} × ${Pp} (pieds)`, L: 2 * (hp + 60), sec: [Pp, pe], mat: "bois", rayon: "Scierie (ou chute de l'assise)", prix: R(pe * Pp * 2 * (hp + 60) * e[1] / 1e9) };
      C.ST.SLABE = { label: `Bois ${e[0].toLowerCase()} 40 × 120 (entretoise)`, L: L, sec: [120, 40], mat: "bois", rayon: "Scierie", prix: R(40 * 120 * L * e[1] / 1e9) };
      const b = [], add2 = (nom, st, x, y, z, dx, dy, dz) => b.push(Object.assign(C.lib.box(nom, R(x), R(y), R(z), R(dx), R(dy), R(dz), C.ST[st].mat), { stock: st }));
      add2("Assise (une pièce)", "SLAB", 0, 0, hp, L, Pp, ea);
      if (p.pieds === "pleins") {
        [ins, L - ins - pe].forEach((x) => add2("Pied plein", "SLABP", x, 15, 0, pe, Pp - 30, hp + (p.assemblage === "tenon" ? ea : 0)));
        if (p.entretoise === "oui") add2("Entretoise (tenons traversants + clés)", "SLABE", ins - 60, R(Pp / 2 - 20), 120, L - 2 * ins + 120, 40, 120);
      } else if (p.pieds === "quatre") {
        [[ins, 30], [L - ins - 70, 30], [ins, Pp - 100], [L - ins - 70, Pp - 100]].forEach(([x, y]) => b.push(Object.assign(C.lib.box("Pied (carrelet 70×70)", x, y, 0, 70, 70, hp + (p.assemblage === "tenon" ? ea : 0), "bois"), { stock: "LIBCA" })));
        if (p.entretoise === "oui") add2("Entretoise (tenons traversants + clés)", "SLABE", ins, R(Pp / 2 - 20), 150, L - 2 * ins, 40, 120);
        C.ST.LIBCA = Object.assign({}, C.ST.LIBCA || {}, { label: `Carrelet ${e[0].toLowerCase()} 70×70`, L: 2500, sec: [70, 70], mat: "bois", rayon: "Scierie / négoce", prix: R(70 * 70 * 2500 * e[1] / 1e9) });
      } else {
        [ins, L - ins - 40].forEach((x) => { b.push(Object.assign(C.lib.box("Pied U – montant", x, 30, 0, 40, 40, hp, "metal"), { stock: "TU40" })); b.push(Object.assign(C.lib.box("Pied U – montant", x, Pp - 70, 0, 40, 40, hp, "metal"), { stock: "TU40" })); b.push(Object.assign(C.lib.box("Pied U – traverse haute", x, 30, hp - 40, 40, Pp - 60, 40, "metal"), { stock: "TU40" })); });
      }
      return b;
    },
    montage: () => [["Pieds", ["Pied plein", "Pied (carrelet 70×70)", "Pied U – montant", "Pied U – traverse haute"]], ["Entretoise", ["Entretoise (tenons traversants + clés)"]], ["Assise", ["Assise (une pièce)"]]],
    quinc: (p) => p.pieds === "metal" ? [["Tire-fonds 8×60 + rondelles (assise sur les U)", 8], ["Patins", 4]] : p.assemblage === "tenon" ? [["Coins en bois dur (tenons traversants)", p.pieds === "pleins" ? 4 : 4], ["Clés de l'entretoise (bois dur 20 × 40 × 120)", p.entretoise === "oui" ? 2 : 0], ["Colle D3 ou époxy", 1]] : p.assemblage === "tourillons" ? [["Tourillons Ø20 × 120 (bois dur)", p.pieds === "pleins" ? 6 : 8], ["Colle époxy (bois épais)", 1]] : [["Boulons d'assemblage / tire-fonds 10 × 150 + rondelles", p.pieds === "pleins" ? 6 : 8], ["Inserts filetés M10 (démontable)", 4]],
    etapes: (p) => [
      `Bois : plateau massif de ${p.ea} mm en ${(C.ESS[p.essence] || C.ESS.chene)[0].toLowerCase()} acheté en scierie, SEC (humidité < 15 % pour l'intérieur, sinon il fend et se tord) ; idéalement séché depuis 1 an par 2,5 cm d'épaisseur, ou séché en séchoir. Demander à la scierie de le dégauchir-raboter.`,
      "Dresser et aplanir l'assise (rabot, ou défonceuse sur luge), poncer 80 → 180, casser les arêtes ; on peut garder un ou les deux bords naturels (« live edge »).",
      p.pieds === "pleins" ? (p.assemblage === "tenon" ? "Pieds pleins : tenon traversant de 1/3 de l'épaisseur sur toute la largeur moins 2 × 30 mm ; mortaise traversante dans l'assise (perçages alignés + ciseau, des deux faces vers le milieu). Fente dans le tenon perpendiculaire au fil de l'assise, coin collé chassé au marteau, araser au ras." : p.assemblage === "tourillons" ? "Pieds pleins : 3 tourillons Ø20 par pied, perçages de 60 mm dans le pied et dans l'assise (gabarit), époxy." : "Pieds pleins : 3 tire-fonds 10 × 150 par pied, percés depuis le dessus et bouchonnés (bouchons du même bois), ou inserts M10 pour démonter.") : p.pieds === "quatre" ? "4 pieds : tenons ronds Ø30 traversants (perceuse + mèche plate, ou tourner les pieds), coins, légèrement écartés (5–8°) pour la stabilité." : "Pieds acier : faire souder ou acheter des U en tube 40×40, fixer l'assise par tire-fonds depuis dessous (trous oblongs : le bois bouge).",
      p.entretoise === "oui" ? "Entretoise : tenons traversant les pieds, bloqués par une clé en bois dur (cale biaise) : se démonte et se resserre ; elle empêche le banc de se déformer dans la longueur." : "Sans entretoise, limiter la longueur (≈ 1,4 m) ou épaissir les pieds.",
      "Finition cuisine : huile dure (contact alimentaire) ou huile-cire, 2–3 couches ; patins feutre.",
    ],
  });
  add("rack_serre_joints", {
    noFix: true, titre: "Rack à serre-joints", cat: "Atelier", mots: "serre-joints serre joint rangement atelier mural rack",
    resume: "Planche murale + rail décollé du mur par des cales : les serre-joints s'y accrochent par leur mâchoire fixe, la barre derrière le rail.",
    params: [DIM("L", "Longueur", 400, 2400, 1000), NB("nb", "Rangées", 1, 3, 1), DIM("ec", "Espace derrière le rail (épaisseur des barres)", 15, 40, 25), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { L, nb, ec } = p, e = k.e, Hr = 145 * nb + 100 * (nb - 1);
      k.pl("Planche murale", 0, 0, 0, L, e, Hr);
      for (let r = 0; r < nb; r++) { const z = r * 245;
        for (let x = 0; x <= L - 45; x += Math.max(200, R((L - 45) / Math.max(1, Math.round((L - 45) / 300))))) k.ta("Cale d'écartement", x, e, z + 45, 45, ec, 45);
        k.pl("Rail d'accrochage", 0, e + ec, z + 30, L, e, 70);
        for (let x = 120; x < L - 60; x += 110) { k.b.push(Object.assign(box("Exemple : serre-joint (barre)", x, e + 2, z - 150, 25, ec - 4, 330, "metal"), { deco: true })); k.b.push(Object.assign(box("Exemple : serre-joint (mâchoire)", x - 10, e + 2, z + 100, 45, ec + e + 40, 45, "metal"), { deco: true })); } }
      return k.b; },
    montage: () => [["Planche murale (au mur)", ["Planche murale"]], ["Cales d'écartement", ["Cale d'écartement"]], ["Rail d'accrochage", ["Rail d'accrochage"]]],
    quinc: (p) => [["Vis 6×80 + chevilles (fixation au mur)", Math.max(4, Math.ceil(p.L / 400) * 2) * p.nb], ["Vis 5×70 (rail → cales → planche)", Math.ceil(p.L / 300 + 1) * 2 * p.nb]],
    etapes: (p) => [`Principe : le rail est décollé de la planche de ${p.ec} mm par des cales. On glisse la barre du serre-joint dans cet espace, derrière le rail : la mâchoire fixe vient se poser sur le dessus du rail et le serre-joint pend, tête en haut (volumes gris sur le dessin).`, `Régler l'espace selon tes serre-joints : épaisseur de la barre + 3 à 5 mm (serre-joints à pompe : ≈ 20 mm, serre-joints à vis : ≈ 10 mm, serre-joints de menuisier/à barre : jusqu'à 30 mm).`, "Visser la planche au mur dans des chevilles adaptées (un lot de serre-joints pèse lourd : 20–40 kg).", "Visser les cales puis le rail au travers, tous les 30 cm."],
  });
  add("accessoires_cleat", {
    titre: "Accessoires pour panneau à tasseaux biseautés", cat: "Atelier", mots: "accessoire french cleat porte perceuse visseuse boite bac etagere tournevis crochet rangement outils mural",
    resume: "Boîte, porte-perceuses, porte-tournevis, petite étagère, crochets… chacun avec un tasseau biseauté au dos : il s'accroche n'importe où sur le panneau mural.",
    params: [{ id: "type", label: "Accessoire", type: "select", options: [["boite", "Bac / boîte"], ["perceuse", "Porte-perceuses / visseuses"], ["tournevis", "Porte-tournevis, limes, ciseaux (planche percée)"], ["etagere", "Petite étagère"], ["crochets", "Crochets (câbles, rallonges, scies)"]], def: "perceuse" },
      DIM("L", "Largeur", 150, 800, 400), NB("n", "Emplacements (perceuses, trous, crochets)", 1, 12, 3), DIM("P", "Profondeur", 80, 300, 180), pBois("pin", BOIS_ALL)],
    build(p) { const k = K(p), { L, n, P } = p, e = k.e, H = k.w;
      const tab = (nom, x, y, z, dx, dy) => lattes(dy, k.w, 0).forEach((s2) => k.pl(nom, x, y + s2.pos, z, dx, s2.w, e)); // planches collées si plus profond qu'une planche
      k.pl("Dos", 0, 0, 0, L, e, H); k.pl("Tasseau biseauté inversé (au dos)", 0, -e, H - 70, L, e, 70);
      if (p.type === "boite") { tab("Fond", 0, e, 0, L, P - e); k.pl("Façade", 0, P - e, e, L, e, 100); k.pl("Côté", 0, e, e, e, P - 2 * e, Math.min(120, k.w)); k.pl("Côté", L - e, e, e, e, P - 2 * e, Math.min(120, k.w)); }
      if (p.type === "perceuse") { tab(`Tablette à ${n} découpes`, 0, e, H - e, L, P); [0, L - e].forEach((x) => k.pl("Console", x, e, H - e - 120, e, P - 20, 120)); }
      if (p.type === "tournevis") { tab(`Tablette percée (${n} trous)`, 0, e, H - e, L, Math.min(P, 100)); [0, L - e].forEach((x) => k.pl("Console", x, e, H - e - 80, e, Math.min(P, 100) - 10, 80)); }
      if (p.type === "etagere") { tab("Tablette", 0, e, H - 60, L, P); k.pl("Rebord", 0, e + P - 15, H - 60 + e, L, 15, 40); [0, L - e].forEach((x) => k.pl("Console", x, e, H - 60 - 120, e, P - 20, 120)); }
      if (p.type === "crochets") for (let i = 0; i < n; i++) k.b.push(Object.assign(box("Crochet (tourillon Ø25 incliné)", R(L / (n + 1) * (i + 1) - 12), e, 40, 25, 130, 25, "bois"), { stock: k.m.TA }));
      return k.b; },
    montage: () => [["Dos + tasseau biseauté (pointe en BAS)", ["Dos", "Tasseau biseauté inversé (au dos)"]], ["Accessoire", ["Fond", "Façade", "Côté", "Console", "Tablette", "Rebord"]]],
    quinc: () => [["Vis 4×40 + colle", 12]],
    etapes: (p) => ["Tasseau au dos : même biseau à 45° que ceux du panneau, mais pointe vers le BAS et côté large contre le dos : il s'emboîte derrière le tasseau du mur.",
      { perceuse: `Porte-perceuses : découper ${p.n} encoches en U dans la tablette (largeur ≈ 45 mm, profondeur ≈ 110 mm, à adapter au manche de tes machines), espacées de 120 mm ; la poignée passe dans l'encoche, la machine repose sur la tablette. Les batteries se rangent dans une boîte à côté.`, tournevis: `Porte-tournevis : percer ${p.n} trous de Ø 8 à 25 mm selon les outils (tester avec les plus gros), en quinconce sur 2 rangées si besoin.`, boite: "Boîte : coller-visser fond, côtés et façade ; percer 2 trous Ø 6 dans le fond pour la poussière.", etagere: "Étagère : rebord de 25 mm à l'avant pour que rien ne glisse.", crochets: `Crochets : ${p.n} tourillons Ø 25 collés dans des trous percés à 10° vers le haut (rien ne glisse), longueur 130 mm.` }[p.type],
      "Poncer, accrocher au panneau, déplacer à volonté."],
  });
  C.FAM = { caisson, table, etagere, boite, cadreM, murale, mkParams, V, quickEt, mirror };
  // épaisseur des panneaux pour tous les modèles qui en utilisent
  Object.keys(GEN).forEach((id) => { const ps = GEN[id].params, i = ps.findIndex((d) => d.id === "panneau"); if (i >= 0 && !ps.some((d) => d.id === "ep")) ps.splice(i + 1, 0, C.lib.pEp()); });
  // bois libre (essence + dimensions) et type d'assemblage pour tous les modèles en bois
  Object.keys(GEN).forEach((id) => { const g = GEN[id], ps = g.params, i = ps.findIndex((d) => d.id === "bois"); if (i < 0) return;
    if (!ps.some((d) => d.id === "essence")) ps.splice(i + 1, 0, ...C.lib.pLibre());
    if (!ps.some((d) => d.id === "fixation") && !g.noFix) {
      // l'option d'assemblage n'a de sens que s'il y a des assemblages de structure (traverses, ceintures…)
      let has = false; try { has = g.build(C.norm(g, {})).some((b) => /Traverse|Ceinture|Longeron|Entretoise|Barreau|Repose|Rail|Raidisseur arrière|Solive|Lisse|Cadre de tablette|Cadre bas/.test(b.nom) && b.mat !== "metal"); } catch (e) {}
      if (has) ps.push(C.lib.pFix());
    } });
})(window);
