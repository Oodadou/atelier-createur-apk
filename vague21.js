/* Vague 21 : petits cadeaux (dessous de plat, vide-poche, support de téléphone). */
(function (G) {
  "use strict";
  const C = G.COMMERCE, GEN = C.GEN;
  const { K, pBois, DIM, NB, lattes, R } = C.lib;
  const NEW = [], addN = (id, d) => { if (!GEN[id]) { GEN[id] = Object.assign({ noFix: true }, d); NEW.push(id); } };
  const sel = (id, label, options, def) => ({ id, label, type: "select", options, def });

  addN("dessous_plat", {
    titre: "Dessous de plat en lattes", cat: "Petits objets", mots: "dessous de plat dessous plat cadeau cuisine lattes chaud table",
    resume: "Lattes collées sur deux traverses avec jours de 6 mm : protège la table des plats chauds. Cadeau d'un après-midi.",
    params: [DIM("c", "Côté", 150, 300, 200), sel("motif", "Motif", [["lattes", "Lattes parallèles"], ["croise", "Lattes croisées (2 couches)"]], "lattes"), pBois("chene", ["chene", "pin", "libre"])],
    build(p) { const k = K(p), c = p.c, e = 12;
      lattes(c, 25, 6).forEach((s) => k.pl("Latte (12 × 25)", 0, s.pos, e, c, s.w, e));
      if (p.motif === "croise") lattes(c, 25, 6).forEach((s) => k.pl("Latte (12 × 25)", s.pos, 0, 0, s.w, c, e)); else [10, c - 35].forEach((x) => k.pl("Traverse dessous", x, 0, 0, 25, c, e));
      return k.b; },
    montage: () => [["Lattes", ["Traverse dessous", "Latte (12 × 25)"]]],
    quinc: () => [["Colle D3 (résiste à l'eau chaude)", 1], ["Patins silicone", 4]],
    etapes: () => ["Refendre des lattes de 12 × 25 dans une planche (scie sur table ou circulaire + guide), ou acheter des baguettes.", "Coller sur les traverses avec des cales de 6 mm entre lattes (allumettes, cales imprimées).", "Arrondir les arêtes, huile alimentaire. Personnaliser : pyrogravure d'un prénom."] });

  addN("vide_poche", {
    titre: "Vide-poche / plateau d'entrée", cat: "Petits objets", mots: "vide poche plateau entree cles monnaie cadeau bois cuir",
    resume: "Petit plateau à rebords, fond doublé de cuir ou de feutrine : clés, monnaie, montre. Se fait avec des chutes.",
    params: [DIM("L", "Longueur", 150, 350, 220), DIM("l", "Largeur", 100, 250, 140), pBois("chene", ["chene", "pin", "libre"])],
    build(p) { const k = K(p), { L, l } = p, e = 10, h = 30;
      k.pl("Fond (CP 5 ou planche)", e, e, 0, L - 2 * e, l - 2 * e, 5); [0, l - e].forEach((y) => k.pl("Rebord long", 0, y, 0, L, e, h)); [0, L - e].forEach((x) => k.pl("Rebord court", x, e, 0, e, l - 2 * e, h));
      return k.b; },
    montage: () => [["Plateau", ["Fond (CP 5 ou planche)", "Rebord long", "Rebord court"]]],
    autresFourn: () => [["Chute de cuir ou feutrine (fond)", 1]],
    quinc: () => [["Colle à bois + colle néoprène (cuir)", 1], ["Patins feutre", 4]],
    etapes: () => ["Rebords coupés d'onglet à 45° (boîte à onglets à imprimer ou scie à onglets), collés au ruban adhésif « en charnière ».", "Fond rainuré (défonceuse ou scie) ou simplement collé dessous.", "Cuir collé au fond, angles arrondis, huile ou cire."] });

  addN("support_telephone", {
    titre: "Support de téléphone / tablette (bloc incliné)", cat: "Petits objets", mots: "support telephone portable smartphone tablette bureau bois cadeau bloc",
    resume: "Bloc de bois massif avec une rainure inclinée à 70° : tient le téléphone en portrait ou paysage, passe-câble de charge.",
    params: [sel("pour", "Pour", [["tel", "Téléphone"], ["tab", "Tablette"]], "tel"), pBois("chene", ["chene", "pin", "libre"])],
    build(p) { const k = K(p), L = p.pour === "tab" ? 180 : 100, P = p.pour === "tab" ? 110 : 80;
      k.ca("Bloc (carrelet ou planches collées)", 0, 0, 0, L, P, 45); return k.b; },
    montage: () => [["Bloc", ["Bloc (carrelet ou planches collées)"]]],
    quinc: () => [["Patins antidérapants", 4]],
    etapes: (p) => [`Rainure de 12 mm de large (${p.pour === "tab" ? "tablette avec coque" : "téléphone avec coque"}), 15 mm de profondeur, inclinée à 20° vers l'arrière : 2 traits de scie inclinée + ciseau à bois.`, "Trou Ø 12 au fond de la rainure, traversant, pour le câble de charge.", "Dessus et arêtes arrondis, huile ou cire."] });

  NEW.forEach((id) => { const ps = GEN[id].params, j = ps.findIndex((d) => d.id === "bois"); if (j >= 0 && !ps.some((d) => d.id === "essence")) ps.splice(j + 1, 0, ...C.lib.pLibre()); });
  G.VAGUE21 = { NEW };
})(window);
