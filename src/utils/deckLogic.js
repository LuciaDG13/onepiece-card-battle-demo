/** Nombre maximum de cartes dans un deck. */
export const MAX_DECK_SIZE = 10;

/**
 * Filtre et déduplique les données brutes de l'API pour ne conserver que les
 * cartes de type "Character" (sans doublon de card_set_id).
 * @param {object[]} rawCards - Tableau brut retourné par l'API
 * @returns {object[]}
 */
export function filtrerCartesPersonnages(rawCards) {
  return rawCards
    .filter((card) => card.card_type === "Character")
    .reduce((acc, card) => {
      if (!acc.find((c) => c.card_set_id === card.card_set_id)) acc.push(card);
      return acc;
    }, []);
}

/**
 * Transforme une carte brute de l'API et ses stats Firebase en objet carte du jeu.
 * @param {{ card_set_id: string, card_name: string, card_image: string }} rawCard
 * @param {{ atk: number, def: number }} stats
 * @returns {{ id: string, name: string, image: string, attack: number, defense: number }}
 */
export function formaterCarte(rawCard, stats) {
  return {
    id: rawCard.card_set_id,
    name: rawCard.card_name,
    image: rawCard.card_image,
    attack: stats.atk,
    defense: stats.def,
  };
}

/**
 * Ajoute ou retire une carte du deck sélectionné.
 * - Si la carte est déjà présente, elle est retirée.
 * - Si le deck est plein (MAX_DECK_SIZE), la carte n'est pas ajoutée.
 * @param {object} card           Carte à toggler ({ id, ... })
 * @param {object[]} selectedDeck Deck courant
 * @returns {object[]}            Nouveau deck (tableau immutable)
 */
export function toggleCard(card, selectedDeck) {
  if (selectedDeck.some((c) => c.id === card.id)) {
    return selectedDeck.filter((c) => c.id !== card.id);
  }
  if (selectedDeck.length >= MAX_DECK_SIZE) {
    return selectedDeck;
  }
  return [...selectedDeck, card];
}

/**
 * Vérifie qu'un deck est valide (exactement MAX_DECK_SIZE cartes).
 * @param {object[]} deck
 * @returns {boolean}
 */
export function isDeckValid(deck) {
  return deck.length === MAX_DECK_SIZE;
}

/**
 * Vérifie qu'un deck est plein (≥ MAX_DECK_SIZE cartes).
 * @param {object[]} deck
 * @returns {boolean}
 */
export function isDeckFull(deck) {
  return deck.length >= MAX_DECK_SIZE;
}
