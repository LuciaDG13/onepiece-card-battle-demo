import { useEffect, useRef, useState } from "react";
import { normaliserCarte } from "../utils/gameLogic";
import {
  HUMAIN,
  ORDI,
  creerPartie,
  lancerAttaque,
  resoudre,
  finResolution,
  choixAttaqueOrdi,
  choixDefenseOrdi,
} from "../utils/soloEngine";

const SECONDES_RESOLUTION = 5;
const DELAI_ORDI_MS = 1300;

/**
 * Partie contre l'ordinateur, entièrement en local.
 * Renvoie les mêmes valeurs que useGameState du jeu multijoueur, pour que
 * l'interface (GamePage) reste identique.
 */
export function useSoloGame(deckHumain, deckOrdi) {
  const [gameState, setGameState] = useState(() => creerPartie(deckHumain, deckOrdi));
  const [compte, setCompte] = useState(SECONDES_RESOLUTION);
  const [selectedPlayerCard, setSelectedCard] = useState(null);
  const gsRef = useRef(gameState);
  useEffect(() => {
    gsRef.current = gameState;
  }, [gameState]);

  const phase = gameState.phase;
  const joueurActif = gameState.joueurActif;
  const status = gameState.status;

  // Décompte pendant l'affichage du résultat, puis retour à la phase d'attaque
  // (si la partie est terminée, l'écran de fin s'affiche à ce moment-là).
  useEffect(() => {
    if (phase !== "resolution") return;
    let restant = SECONDES_RESOLUTION;
    const id = setInterval(() => {
      restant -= 1;
      setCompte(restant);
      if (restant <= 0) {
        clearInterval(id);
        setCompte(SECONDES_RESOLUTION);
        setGameState((e) => finResolution(e));
      }
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  // L'ordinateur joue après un court délai
  useEffect(() => {
    if (status !== "in_game") return;
    let id;
    if (phase === "attaque" && joueurActif === ORDI) {
      id = setTimeout(() => {
        const e = gsRef.current;
        setGameState(lancerAttaque(e, choixAttaqueOrdi(e)));
      }, DELAI_ORDI_MS);
    } else if (phase === "defense" && joueurActif === HUMAIN) {
      id = setTimeout(() => {
        const e = gsRef.current;
        setGameState(resoudre(e, choixDefenseOrdi(e)));
      }, DELAI_ORDI_MS);
    }
    return () => clearTimeout(id);
  }, [phase, joueurActif, status]);

  const isMyTurn = joueurActif === HUMAIN;
  const isAttackPhase = phase === "attaque";
  const isDefensePhase = phase === "defense";
  const isResolutionPhase = phase === "resolution";
  const isDefending = !isMyTurn && isDefensePhase;

  function handleChooseCard(card) {
    if (!isMyTurn || !isAttackPhase) return;
    setSelectedCard(card);
    setGameState((e) => lancerAttaque(e, card));
  }

  function handleBlock(card) {
    if (!isDefending) return;
    setSelectedCard(null);
    setGameState((e) => resoudre(e, card));
  }

  function handleEncaisser() {
    if (!isDefending) return;
    setSelectedCard(null);
    setGameState((e) => resoudre(e, null));
  }

  const myState = gameState[HUMAIN];
  const opponentState = gameState[ORDI];
  const resolutionData = gameState.resolution ?? null;

  const fieldAttack =
    isResolutionPhase && resolutionData
      ? normaliserCarte(resolutionData.carteAttaquante)
      : isDefensePhase && gameState.carteAttaquante
      ? normaliserCarte(gameState.carteAttaquante)
      : null;

  const fieldDefense =
    isResolutionPhase && resolutionData ? normaliserCarte(resolutionData.carteDefenseure) : null;

  const attackerAtk =
    isDefending && gameState.carteAttaquante
      ? normaliserCarte(gameState.carteAttaquante).attack
      : null;

  let infoMessage = "";
  if (!isResolutionPhase && !isDefending) {
    if (isMyTurn && isAttackPhase) infoMessage = "C'est ton tour, choisis une carte pour attaquer";
    else if (isMyTurn && isDefensePhase) infoMessage = "L'ordinateur choisit sa défense...";
  }

  return {
    gameState,
    myKey: HUMAIN,
    opponentKey: ORDI,
    myState,
    opponentState,
    isMyTurn,
    isAttackPhase,
    isDefensePhase,
    isResolutionPhase,
    isDefending,
    monTerrain: myState.terrain.map(normaliserCarte),
    terrainAdversaire: opponentState.terrain.map(normaliserCarte),
    fieldAttack,
    fieldDefense,
    attackerAtk,
    resolutionData,
    compte,
    infoMessage,
    selectedPlayerCard,
    handleChooseCard,
    handleBlock,
    handleEncaisser,
  };
}
