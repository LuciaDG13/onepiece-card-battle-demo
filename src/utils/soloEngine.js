import { determinerStatutPartie, normaliserCarte, piocherCartes } from "./gameLogic";

/**
 * Moteur de la démo solo : fonctions pures, sans React ni réseau.
 * Le joueur humain est toujours "joueur1", l'ordinateur "joueur2".
 * Les règles sont celles du jeu multijoueur (voir gameLogic.js).
 */

export const HUMAIN = "joueur1";
export const ORDI = "joueur2";
export const PV_DEPART = 5;
export const TAILLE_TERRAIN = 3;

const autre = (cle) => (cle === HUMAIN ? ORDI : HUMAIN);

/** Tire un élément au hasard dans un tableau non vide. */
export function elementAleatoire(tableau, aleatoire = Math.random) {
  return tableau[Math.floor(aleatoire() * tableau.length)];
}

/** État initial d'une partie. `premier` permet de forcer le premier joueur (tests). */
export function creerPartie(deckHumain, deckOrdi, premier = null) {
  const { piochees: t1, reste: d1 } = piocherCartes(deckHumain, TAILLE_TERRAIN);
  const { piochees: t2, reste: d2 } = piocherCartes(deckOrdi, TAILLE_TERRAIN);
  return {
    joueurActif: premier ?? (Math.random() < 0.5 ? HUMAIN : ORDI),
    phase: "attaque",
    carteAttaquante: null,
    resolution: null,
    status: "in_game",
    resultat: null,
    joueur1: { pv: PV_DEPART, terrain: t1, deck: d1 },
    joueur2: { pv: PV_DEPART, terrain: t2, deck: d2 },
  };
}

/** Le joueur actif choisit une carte pour attaquer : on passe en phase de défense. */
export function lancerAttaque(etat, carte) {
  if (etat.phase !== "attaque" || etat.status !== "in_game") return etat;
  const attaquant = etat.joueurActif;
  if (!etat[attaquant].terrain.some((c) => c.id === carte.id)) return etat;
  return { ...etat, phase: "defense", carteAttaquante: carte };
}

/**
 * Le défenseur bloque avec `carteDefenseure`, ou encaisse (null).
 * Même déroulé que resoudreAttaque() du jeu multijoueur : le défenseur perd 1 PV
 * si l'attaque est strictement supérieure à la défense (ou s'il encaisse), les cartes
 * qui se sont affrontées quittent le terrain, puis chaque terrain est complété à 3
 * par des cartes tirées au hasard dans le deck. Les rôles s'échangent ensuite.
 */
export function resoudre(etat, carteDefenseure) {
  if (etat.phase !== "defense" || etat.status !== "in_game") return etat;

  const attaquantKey = etat.joueurActif;
  const defenseurKey = autre(attaquantKey);
  const attaquante = normaliserCarte(etat.carteAttaquante);
  const defCard = carteDefenseure ? normaliserCarte(carteDefenseure) : null;

  if (defCard && !etat[defenseurKey].terrain.some((c) => c.id === defCard.id)) return etat;

  let terrainDef = [...etat[defenseurKey].terrain];
  let terrainAtt = [...etat[attaquantKey].terrain];
  let pvDef = etat[defenseurKey].pv;
  const pvAtt = etat[attaquantKey].pv;
  const deckDef = [...etat[defenseurKey].deck];
  const deckAtt = [...etat[attaquantKey].deck];
  let message;

  if (defCard) {
    terrainDef = terrainDef.filter((c) => c.id !== defCard.id);
    terrainAtt = terrainAtt.filter((c) => c.id !== attaquante.id);
    if (attaquante.attack > defCard.defense) {
      pvDef -= 1;
      message = `${attaquante.name} bat ${defCard.name} : -1 PV`;
    } else {
      message = `${defCard.name} résiste à ${attaquante.name}. Aucun PV perdu.`;
    }
  } else {
    terrainAtt = terrainAtt.filter((c) => c.id !== attaquante.id);
    pvDef -= 1;
    message = `Attaque directe de ${attaquante.name} — -1 PV`;
  }

  for (const [terrain, deck] of [[terrainDef, deckDef], [terrainAtt, deckAtt]]) {
    while (terrain.length < TAILLE_TERRAIN && deck.length > 0) {
      const idx = Math.floor(Math.random() * deck.length);
      terrain.push(deck[idx]);
      deck.splice(idx, 1);
    }
  }

  const { status, resultat } = determinerStatutPartie(
    pvDef, pvAtt, terrainDef, deckDef, terrainAtt, deckAtt, defenseurKey, attaquantKey
  );

  return {
    ...etat,
    phase: "resolution",
    joueurActif: defenseurKey,
    status,
    resultat,
    resolution: {
      carteAttaquante: attaquante,
      carteDefenseure: defCard,
      message,
    },
    [defenseurKey]: { pv: pvDef, terrain: terrainDef, deck: deckDef },
    [attaquantKey]: { pv: pvAtt, terrain: terrainAtt, deck: deckAtt },
  };
}

/** Fin de l'affichage du résultat : on revient à la phase d'attaque. */
export function finResolution(etat) {
  if (etat.phase !== "resolution") return etat;
  return { ...etat, phase: "attaque", carteAttaquante: null, resolution: null };
}

/** Choix de l'ordinateur en attaque : une carte au hasard de son terrain. */
export function choixAttaqueOrdi(etat, aleatoire = Math.random) {
  return elementAleatoire(etat[ORDI].terrain, aleatoire);
}

/**
 * Choix de l'ordinateur en défense : une chance sur deux d'encaisser (null),
 * sinon une carte au hasard de son terrain.
 */
export function choixDefenseOrdi(etat, aleatoire = Math.random) {
  const terrain = etat[ORDI].terrain;
  if (terrain.length === 0 || aleatoire() < 0.5) return null;
  return elementAleatoire(terrain, aleatoire);
}
