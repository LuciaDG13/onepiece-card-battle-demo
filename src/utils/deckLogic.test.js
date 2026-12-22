import { describe, it, expect } from "vitest";
import { toggleCard, isDeckValid, isDeckFull, MAX_DECK_SIZE, filtrerCartesPersonnages, formaterCarte } from "./deckLogic";


describe("toggleCard", () => {
  const card1 = { id: "1", name: "Luffy" };
  const card2 = { id: "2", name: "Zoro" };
  const card3 = { id: "3", name: "Nami" };

  it("ajoute une carte absente du deck", () => {
    const result = toggleCard(card1, []);
    expect(result).toEqual([card1]);
  });

  it("ajoute une carte à un deck non vide", () => {
    const result = toggleCard(card2, [card1]);
    expect(result).toEqual([card1, card2]);
  });

  it("retire une carte déjà présente dans le deck", () => {
    const result = toggleCard(card1, [card1, card2]);
    expect(result).toEqual([card2]);
  });

  it("retire une carte au milieu du deck", () => {
    const result = toggleCard(card2, [card1, card2, card3]);
    expect(result).toEqual([card1, card3]);
  });

  it("ne dépasse pas MAX_DECK_SIZE cartes", () => {
    const fullDeck = Array.from({ length: MAX_DECK_SIZE }, (_, i) => ({
      id: String(i),
      name: `Carte ${i}`,
    }));
    const newCard = { id: "99", name: "Hors-limite" };
    const result = toggleCard(newCard, fullDeck);
    expect(result.length).toBe(MAX_DECK_SIZE);
    expect(result).toEqual(fullDeck);
  });

  it("ne modifie pas le deck original (immutabilité lors d'un ajout)", () => {
    const deck = [card1];
    const result = toggleCard(card2, deck);
    expect(deck).toEqual([card1]);
    expect(result).toEqual([card1, card2]);
  });

  it("ne modifie pas le deck original (immutabilité lors d'un retrait)", () => {
    const deck = [card1, card2];
    const result = toggleCard(card1, deck);
    expect(deck).toEqual([card1, card2]);
    expect(result).toEqual([card2]);
  });

  it("retourne exactement le même tableau si le deck est plein et la carte absente", () => {
    const fullDeck = Array.from({ length: MAX_DECK_SIZE }, (_, i) => ({
      id: String(i),
    }));
    const newCard = { id: "99" };
    const result = toggleCard(newCard, fullDeck);
    expect(result).toBe(fullDeck);
  });

  it("peut retirer une carte d'un deck plein", () => {
    const fullDeck = Array.from({ length: MAX_DECK_SIZE }, (_, i) => ({
      id: String(i),
    }));
    const result = toggleCard(fullDeck[0], fullDeck);
    expect(result.length).toBe(MAX_DECK_SIZE - 1);
    expect(result.some((c) => c.id === fullDeck[0].id)).toBe(false);
  });

  it("round-trip : ajouter puis retirer une carte revient au deck initial", () => {
    const deck = [card1];
    const apresAjout = toggleCard(card2, deck);
    const apresRetrait = toggleCard(card2, apresAjout);
    expect(apresRetrait).toEqual(deck);
  });

  it("accepte l'ajout quand le deck a exactement MAX_DECK_SIZE - 1 cartes", () => {
    const presque = Array.from({ length: MAX_DECK_SIZE - 1 }, (_, i) => ({ id: String(i) }));
    const newCard = { id: "99" };
    const result = toggleCard(newCard, presque);
    expect(result.length).toBe(MAX_DECK_SIZE);
  });
});

describe("isDeckValid", () => {
  it(`retourne true pour un deck de ${MAX_DECK_SIZE} cartes`, () => {
    const deck = Array.from({ length: MAX_DECK_SIZE }, (_, i) => ({ id: String(i) }));
    expect(isDeckValid(deck)).toBe(true);
  });

  it("retourne false pour un deck vide", () => {
    expect(isDeckValid([])).toBe(false);
  });

  it("retourne false pour un deck de 9 cartes", () => {
    const deck = Array.from({ length: 9 }, (_, i) => ({ id: String(i) }));
    expect(isDeckValid(deck)).toBe(false);
  });

  it("retourne false pour un deck de 11 cartes", () => {
    const deck = Array.from({ length: 11 }, (_, i) => ({ id: String(i) }));
    expect(isDeckValid(deck)).toBe(false);
  });
});

describe("isDeckFull", () => {
  it(`retourne true pour un deck de ${MAX_DECK_SIZE} cartes`, () => {
    const deck = Array.from({ length: MAX_DECK_SIZE }, (_, i) => ({ id: String(i) }));
    expect(isDeckFull(deck)).toBe(true);
  });

  it("retourne false pour un deck vide", () => {
    expect(isDeckFull([])).toBe(false);
  });

  it("retourne false pour un deck de 9 cartes", () => {
    const deck = Array.from({ length: 9 }, (_, i) => ({ id: String(i) }));
    expect(isDeckFull(deck)).toBe(false);
  });

  it("retourne true pour un deck de plus de MAX_DECK_SIZE cartes", () => {
    const deck = Array.from({ length: MAX_DECK_SIZE + 1 }, (_, i) => ({ id: String(i) }));
    expect(isDeckFull(deck)).toBe(true);
  });
});

describe("filtrerCartesPersonnages", () => {
  const rawCards = [
    { card_set_id: "OP01-001", card_type: "Character", card_name: "Luffy" },
    { card_set_id: "OP01-002", card_type: "Leader",    card_name: "Shanks" },
    { card_set_id: "OP01-003", card_type: "Character", card_name: "Nami" },
    { card_set_id: "OP01-001", card_type: "Character", card_name: "Luffy Alt" }, // doublon
    { card_set_id: "OP01-004", card_type: "Event",     card_name: "Gear 5" },
  ];

  it("ne conserve que les cartes de type 'Character'", () => {
    const result = filtrerCartesPersonnages(rawCards);
    expect(result.every((c) => c.card_type === "Character")).toBe(true);
  });

  it("exclut les cartes Leader et Event", () => {
    const result = filtrerCartesPersonnages(rawCards);
    expect(result.some((c) => c.card_name === "Shanks")).toBe(false);
    expect(result.some((c) => c.card_name === "Gear 5")).toBe(false);
  });

  it("déduplique par card_set_id (garde la première occurrence)", () => {
    const result = filtrerCartesPersonnages(rawCards);
    const ids = result.map((c) => c.card_set_id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(result.find((c) => c.card_set_id === "OP01-001").card_name).toBe("Luffy");
  });

  it("retourne un tableau vide si aucun Character", () => {
    const result = filtrerCartesPersonnages([
      { card_set_id: "X", card_type: "Leader", card_name: "Boss" },
    ]);
    expect(result).toEqual([]);
  });

  it("retourne un tableau vide pour une entrée vide", () => {
    expect(filtrerCartesPersonnages([])).toEqual([]);
  });
});

describe("formaterCarte", () => {
  const rawCard = { card_set_id: "OP01-001", card_name: "Luffy", card_image: "luffy.png" };
  const stats = { atk: 7, def: 4 };

  it("produit un objet avec les bons champs", () => {
    const result = formaterCarte(rawCard, stats);
    expect(result).toEqual({
      id: "OP01-001",
      name: "Luffy",
      image: "luffy.png",
      attack: 7,
      defense: 4,
    });
  });

  it("mappe atk → attack et def → defense", () => {
    const result = formaterCarte(rawCard, { atk: 3, def: 9 });
    expect(result.attack).toBe(3);
    expect(result.defense).toBe(9);
  });
});
