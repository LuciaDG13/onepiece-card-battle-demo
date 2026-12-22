import { describe, it, expect, vi, afterEach } from "vitest";
import {
  normaliserCarte,
  piocherCartes,
  calculerResultatCombat,
  determinerStatutPartie,
  initialiserGameState,
} from "./gameLogic";

describe("normaliserCarte", () => {
  it("retourne null si la carte est null", () => {
    expect(normaliserCarte(null)).toBeNull();
  });

  it("conserve attack et defense si déjà présents", () => {
    const card = { id: "1", name: "Luffy", attack: 7, defense: 5 };
    const result = normaliserCarte(card);
    expect(result.attack).toBe(7);
    expect(result.defense).toBe(5);
  });

  it("convertit atk → attack et def → defense", () => {
    const card = { id: "1", name: "Zoro", atk: 8, def: 3 };
    const result = normaliserCarte(card);
    expect(result.attack).toBe(8);
    expect(result.defense).toBe(3);
  });

  it("préfère attack sur atk si les deux sont présents", () => {
    const card = { id: "1", name: "Nami", attack: 4, atk: 9 };
    const result = normaliserCarte(card);
    expect(result.attack).toBe(4);
  });

  it("conserve les autres propriétés de la carte", () => {
    const card = { id: "42", name: "Robin", image: "robin.png", atk: 6, def: 4 };
    const result = normaliserCarte(card);
    expect(result.id).toBe("42");
    expect(result.name).toBe("Robin");
    expect(result.image).toBe("robin.png");
  });

  it("conserve attack = 0 (ne confond pas ?? avec ||)", () => {
    const card = { id: "1", name: "Faible", attack: 0, atk: 5, defense: 0, def: 5 };
    const result = normaliserCarte(card);
    expect(result.attack).toBe(0);
    expect(result.defense).toBe(0);
  });
});

describe("piocherCartes", () => {
  const deck = [
    { id: "1" },
    { id: "2" },
    { id: "3" },
    { id: "4" },
    { id: "5" },
  ];

  it("pioche le bon nombre de cartes", () => {
    const { piochees } = piocherCartes(deck, 3);
    expect(piochees.length).toBe(3);
  });

  it("le reste contient exactement les cartes non piochées", () => {
    const { piochees, reste } = piocherCartes(deck, 3);
    expect(reste.length).toBe(2);
    expect(piochees.length + reste.length).toBe(deck.length);
  });

  it("toutes les cartes piochées sont présentes dans le deck original", () => {
    const { piochees } = piocherCartes(deck, 3);
    piochees.forEach((c) => {
      expect(deck.some((d) => d.id === c.id)).toBe(true);
    });
  });

  it("aucune carte n'est dupliquée entre piochees et reste", () => {
    const { piochees, reste } = piocherCartes(deck, 3);
    const ids = [...piochees, ...reste].map((c) => c.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("ne modifie pas le deck original (immutabilité)", () => {
    const original = deck.map((c) => ({ ...c }));
    piocherCartes(deck, 3);
    expect(deck).toEqual(original);
  });

  it("pioche toutes les cartes si count >= taille du deck", () => {
    const { piochees, reste } = piocherCartes(deck, 10);
    expect(piochees.length).toBe(deck.length);
    expect(reste.length).toBe(0);
  });

  it("retourne un reste vide si count = 0", () => {
    const { piochees, reste } = piocherCartes(deck, 0);
    expect(piochees.length).toBe(0);
    expect(reste.length).toBe(deck.length);
  });

  it("deck vide → piochees et reste sont vides", () => {
    const { piochees, reste } = piocherCartes([], 3);
    expect(piochees.length).toBe(0);
    expect(reste.length).toBe(0);
  });
});

describe("calculerResultatCombat", () => {
  const attaquante = { name: "Luffy", attack: 7, defense: 4 };
  const forteDefenseure = { name: "BigMom", attack: 5, defense: 9 };
  const faibleDefenseure = { name: "Koby", attack: 1, defense: 3 };

  it("attaque directe (sans défenseure) : perd 1 PV", () => {
    const result = calculerResultatCombat(attaquante, null);
    expect(result.pvMoiDelta).toBe(-1);
  });

  it("attaque directe : le message mentionne 'directe'", () => {
    const result = calculerResultatCombat(attaquante, null);
    expect(result.message).toContain("directe");
  });

  it("attaquant gagne (attack > defense) : défenseur perd 1 PV", () => {
    const result = calculerResultatCombat(attaquante, faibleDefenseure); // 7 > 3
    expect(result.pvMoiDelta).toBe(-1);
  });

  it("attaquant gagne : le message contient le nom de l'attaquant", () => {
    const result = calculerResultatCombat(attaquante, faibleDefenseure);
    expect(result.message).toContain(attaquante.name);
  });

  it("défenseur résiste (attack <= defense) : aucun PV perdu", () => {
    const result = calculerResultatCombat(attaquante, forteDefenseure); // 7 < 9
    expect(result.pvMoiDelta).toBe(0);
  });

  it("défenseur résiste : le message contient le nom du défenseur", () => {
    const result = calculerResultatCombat(attaquante, forteDefenseure);
    expect(result.message).toContain(forteDefenseure.name);
  });

  it("attaque égale à la défense → défenseur résiste (pas de >)", () => {
    const egal = { name: "Attaquant", attack: 5, defense: 0 };
    const mur = { name: "Mur", attack: 0, defense: 5 };
    const result = calculerResultatCombat(egal, mur);
    expect(result.pvMoiDelta).toBe(0);
  });
});

describe("determinerStatutPartie", () => {
  const terrain = [{ id: "1" }];
  const deck = [{ id: "2" }];
  const vide = [];

  it("partie en cours si les deux joueurs ont des PV et des cartes", () => {
    const result = determinerStatutPartie(3, 5, terrain, deck, terrain, deck, "joueur1", "joueur2");
    expect(result.status).toBe("in_game");
    expect(result.resultat).toBeNull();
  });

  it("double KO si les deux joueurs ont 0 PV ou moins", () => {
    const result = determinerStatutPartie(0, 0, terrain, deck, terrain, deck, "joueur1", "joueur2");
    expect(result.status).toBe("terminee");
    expect(result.resultat.gagnant).toBe("nul");
    expect(result.resultat.raison).toBe("double_ko");
  });

  it("l'adversaire gagne si pvMoi <= 0", () => {
    const result = determinerStatutPartie(0, 3, terrain, deck, terrain, deck, "joueur1", "joueur2");
    expect(result.status).toBe("terminee");
    expect(result.resultat.gagnant).toBe("joueur2");
    expect(result.resultat.raison).toBe("pv");
  });

  it("je gagne si pvAdv <= 0", () => {
    const result = determinerStatutPartie(3, 0, terrain, deck, terrain, deck, "joueur1", "joueur2");
    expect(result.status).toBe("terminee");
    expect(result.resultat.gagnant).toBe("joueur1");
    expect(result.resultat.raison).toBe("pv");
  });

  it("nul si les deux joueurs n'ont plus de cartes", () => {
    const result = determinerStatutPartie(2, 2, vide, vide, vide, vide, "joueur1", "joueur2");
    expect(result.status).toBe("terminee");
    expect(result.resultat.gagnant).toBe("nul");
    expect(result.resultat.raison).toBe("plus_de_cartes");
  });

  it("je gagne si l'adversaire n'a plus de cartes", () => {
    const result = determinerStatutPartie(2, 2, terrain, deck, vide, vide, "joueur1", "joueur2");
    expect(result.status).toBe("terminee");
    expect(result.resultat.gagnant).toBe("joueur1");
    expect(result.resultat.raison).toBe("plus_de_cartes");
  });

  it("l'adversaire gagne si je n'ai plus de cartes", () => {
    const result = determinerStatutPartie(2, 2, vide, vide, terrain, deck, "joueur1", "joueur2");
    expect(result.status).toBe("terminee");
    expect(result.resultat.gagnant).toBe("joueur2");
    expect(result.resultat.raison).toBe("plus_de_cartes");
  });

  it("double KO a priorité sur la pénurie de cartes", () => {
    const result = determinerStatutPartie(0, 0, vide, vide, vide, vide, "joueur1", "joueur2");
    expect(result.resultat.raison).toBe("double_ko");
  });

  it("la raison est 'pv' même si les decks sont aussi vides (PV prioritaire)", () => {
    // pvMoi=0 ET decks vides : c'est les PV qui ont causé la fin, pas les cartes
    const result = determinerStatutPartie(0, 3, vide, vide, vide, vide, "joueur1", "joueur2");
    expect(result.resultat.raison).toBe("pv");
    expect(result.resultat.gagnant).toBe("joueur2");
  });
});

describe("initialiserGameState [bouchon Math.random]", () => {
  const deck1 = Array.from({ length: 10 }, (_, i) => ({ id: `j1-${i}`, name: `Carte J1 ${i}` }));
  const deck2 = Array.from({ length: 10 }, (_, i) => ({ id: `j2-${i}`, name: `Carte J2 ${i}` }));

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("place exactement 3 cartes sur chaque terrain au départ", () => {
    const gs = initialiserGameState(deck1, deck2);
    expect(gs.joueur1.terrain.length).toBe(3);
    expect(gs.joueur2.terrain.length).toBe(3);
  });

  it("le deck restant de chaque joueur contient 7 cartes", () => {
    const gs = initialiserGameState(deck1, deck2);
    expect(gs.joueur1.deck.length).toBe(7);
    expect(gs.joueur2.deck.length).toBe(7);
  });

  it("les cartes du terrain ne figurent pas dans le deck restant", () => {
    const gs = initialiserGameState(deck1, deck2);
    const terrainIds1 = gs.joueur1.terrain.map((c) => c.id);
    const deckIds1 = gs.joueur1.deck.map((c) => c.id);
    expect(terrainIds1.some((id) => deckIds1.includes(id))).toBe(false);
  });

  it("la phase initiale est 'attaque'", () => {
    const gs = initialiserGameState(deck1, deck2);
    expect(gs.phase).toBe("attaque");
  });

  it("chaque joueur commence avec 5 PV", () => {
    const gs = initialiserGameState(deck1, deck2);
    expect(gs.joueur1.pv).toBe(5);
    expect(gs.joueur2.pv).toBe(5);
  });

  it("[bouchon] Math.random < 0.5 → joueur1 commence", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.3);
    const gs = initialiserGameState(deck1, deck2);
    expect(gs.joueurActif).toBe("joueur1");
  });

  it("[bouchon] Math.random >= 0.5 → joueur2 commence", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.7);
    const gs = initialiserGameState(deck1, deck2);
    expect(gs.joueurActif).toBe("joueur2");
  });
});
