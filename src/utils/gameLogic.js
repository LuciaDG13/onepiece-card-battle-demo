/**
 * Normalise les stats d'une carte : unifie les champs atk/def et attack/defense.
 * @param {object|null} card
 * @returns {object|null}
 */
export function normaliserCarte(card) {
  if (!card) return null;
  return {
    ...card,
    attack: card.attack ?? card.atk,
    defense: card.defense ?? card.def,
  };
}

export function piocherCartes(deck, count) {
  const shuffled = [...deck].sort(() => Math.random() - 0.5);
  return {
    piochees: shuffled.slice(0, count),
    reste: shuffled.slice(count),
  };
}

/**
 * Calcule le résultat d'un combat entre une carte attaquante et une carte défenseure.
 * Si `defenseure` est null, il s'agit d'une attaque directe.
 * @param {{ name: string, attack: number }} attaquante
 * @param {{ name: string, defense: number }|null} defenseure
 * @returns {{ pvMoiDelta: number, message: string }}
 */
export function calculerResultatCombat(attaquante, defenseure) {
  if (!defenseure) {
    return {
      pvMoiDelta: -1,
      message: `Attaque directe de ${attaquante.name} — -1 PV`,
    };
  }
  if (attaquante.attack > defenseure.defense) {
    return {
      pvMoiDelta: -1,
      message: `${attaquante.name} bat ${defenseure.name} : -1 PV`,
    };
  }
  return {
    pvMoiDelta: 0,
    message: `${defenseure.name} résiste à ${attaquante.name}. Aucun PV perdu.`,
  };
}

/**
 * Crée l'état initial d'une partie à partir des decks des deux joueurs.
 * Pioche 3 cartes pour chaque terrain et choisit aléatoirement le premier joueur.
 * @param {object[]} deck1 - Deck du joueur 1
 * @param {object[]} deck2 - Deck du joueur 2
 * @returns {object} gameState initial
 */
export function initialiserGameState(deck1, deck2) {
  const joueurActif = Math.random() < 0.5 ? "joueur1" : "joueur2";
  const { piochees: terrain1, reste: newDeck1 } = piocherCartes(deck1, 3);
  const { piochees: terrain2, reste: newDeck2 } = piocherCartes(deck2, 3);
  return {
    joueurActif,
    phase: "attaque",
    carteAttaquante: null,
    resolution: null,
    joueur1: { pv: 5, terrain: terrain1, deck: newDeck1 },
    joueur2: { pv: 5, terrain: terrain2, deck: newDeck2 },
  };
}

/**
 * Détermine le statut de la partie après un combat.
 * @param {number} pvMoi       PV du joueur courant (défenseur)
 * @param {number} pvAdv       PV de l'adversaire (attaquant)
 * @param {object[]} terrainMoi
 * @param {object[]} deckMoi
 * @param {object[]} terrainAdv
 * @param {object[]} deckAdv
 * @param {string} myKey       "joueur1" ou "joueur2"
 * @param {string} opponentKey "joueur1" ou "joueur2"
 * @returns {{ status: string, resultat: object|null }}
 */
export function determinerStatutPartie(
  pvMoi,
  pvAdv,
  terrainMoi,
  deckMoi,
  terrainAdv,
  deckAdv,
  myKey,
  opponentKey
) {
  const plusDeCartesMoi = terrainMoi.length === 0 && deckMoi.length === 0;
  const plusDeCartesAdv = terrainAdv.length === 0 && deckAdv.length === 0;

  if (pvMoi <= 0 && pvAdv <= 0) {
    return { status: "terminee", resultat: { gagnant: "nul", raison: "double_ko" } };
  }
  if (pvMoi <= 0) {
    return { status: "terminee", resultat: { gagnant: opponentKey, raison: "pv" } };
  }
  if (pvAdv <= 0) {
    return { status: "terminee", resultat: { gagnant: myKey, raison: "pv" } };
  }
  if (plusDeCartesMoi && plusDeCartesAdv) {
    return { status: "terminee", resultat: { gagnant: "nul", raison: "plus_de_cartes" } };
  }
  if (plusDeCartesAdv) {
    return { status: "terminee", resultat: { gagnant: myKey, raison: "plus_de_cartes" } };
  }
  if (plusDeCartesMoi) {
    return { status: "terminee", resultat: { gagnant: opponentKey, raison: "plus_de_cartes" } };
  }
  return { status: "in_game", resultat: null };
}
