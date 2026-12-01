/* Bibliothèque des essences de bois + petits objets cadeaux (vague 21). */
(function (G) {
  "use strict";
  // [id, nom, densité kg/m³, dureté (1 tendre → 5 très dur), extérieur, travail (1 facile → 5 difficile), usages, finition, remarques]
  G.ESSENCES = [
    ["chene", "Chêne", 700, 4, "Oui (classe 3–4, sans aubier)", 3, "Meubles, tables, escaliers, parquets, extérieur", "Huile dure, cire, vernis ; vieillit en gris argenté dehors", "Tanins : tache au contact du fer humide (vis inox). Très stable une fois sec."],
    ["chataignier", "Châtaignier", 590, 3, "Oui (naturellement durable)", 2, "Piquets, clôtures, bardage, meubles rustiques", "Huile, saturateur", "Riche en tanins comme le chêne ; plus léger, se fend bien."],
    ["hetre", "Hêtre", 720, 4, "Non", 3, "Jouets, ustensiles, chaises, établis, tournage", "Huile alimentaire, vernis", "Bouge beaucoup avec l'humidité ; idéal pour pièces tournées et outils."],
    ["frene", "Frêne", 680, 4, "Non (sauf thermo-frêne)", 3, "Manches d'outils, chaises cintrées, meubles", "Huile, vernis", "Très souple et résistant aux chocs, se cintre à la vapeur."],
    ["noyer", "Noyer", 650, 3, "Non", 2, "Meubles fins, plateaux, tournage, boîtes", "Huile, cire, vernis mat", "Couleur chaude, se travaille très bien ; cher."],
    ["merisier", "Merisier", 620, 3, "Non", 2, "Meubles de style, ébénisterie, tournage", "Huile, cire, vernis", "Fonce à la lumière (rosé → brun roux)."],
    ["erable", "Érable", 650, 4, "Non", 3, "Planches à découper, plans de travail, tournage, instruments", "Huile alimentaire, vernis", "Très dur et serré, clair : parfait en contraste avec le noyer."],
    ["robinier", "Robinier (acacia)", 740, 5, "Oui (le plus durable d'Europe, classe 4)", 4, "Terrasses, mobilier de jardin, piquets, jeux d'extérieur", "Huile ou rien", "Imputrescible sans traitement ; dur à usiner et à visser (pré-percer)."],
    ["olivier", "Olivier", 850, 5, "Non (fissure)", 4, "Ustensiles, planches, tournage, petits objets", "Huile alimentaire", "Veinage magnifique ; souvent en petites sections, à faire sécher lentement."],
    ["douglas", "Douglas", 530, 2, "Oui (classe 3 sans aubier)", 2, "Bardage, charpente, abris, mobilier de jardin, terrasses", "Saturateur, lasure, ou rien (grisaille)", "Bon compromis prix / durabilité dehors ; peut résiner un peu."],
    ["meleze", "Mélèze", 600, 3, "Oui (classe 3)", 2, "Bardage, terrasses, bateaux, chalets", "Saturateur ou rien", "Résineux le plus durable ; parfois très résineux (dégraisser avant finition)."],
    ["pin", "Pin", 500, 2, "Seulement traité autoclave (classe 3–4)", 1, "Meubles d'intérieur, étagères, palettes, débutants", "Vernis, peinture, cire, huile", "Pas cher, facile ; nœuds à vernir (ils ressortent sous la peinture)."],
    ["sapin", "Sapin / épicéa", 450, 1, "Non (ou traité)", 1, "Charpente légère, tasseaux, caisses, coffrages", "Peinture, lasure", "Très tendre (se marque à l'ongle) ; le moins cher."],
    ["peuplier", "Peuplier", 450, 1, "Non", 1, "Contreplaqué, caisses, cagettes, découpe laser, jouets légers", "Peinture, vernis", "Léger et sans odeur ; peluche au ponçage (bois « laineux »)."],
    ["cedre", "Cèdre rouge", 380, 1, "Oui (naturellement durable)", 1, "Bardage, saunas, nichoirs, ruches, coffres anti-mites", "Rien ou huile", "Très léger, odeur agréable, repousse les mites ; tendre."],
    ["recup", "Bois de récup", 0, 3, "Selon l'essence", 3, "Meubles rustiques, déco, tables à caractère", "Selon l'essence", "Détecter les clous (détecteur ou aimant) avant de scier ; vérifier l'absence de traitement toxique."],
  ];
  G.essence = (id) => (G.ESSENCES || []).find((e) => e[0] === id);
})(window);
