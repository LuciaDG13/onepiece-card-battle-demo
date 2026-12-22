import { useSoloGame } from "../hooks/useSoloGame";

import Hand from "../components/hand/Hand";
import Player from "../components/player/Player";
import Field from "../components/game/Field";
import Oponent from "../components/oponent/Oponent";
import ButtonBack from "../components/buttons/Button-back";
import EndOverlay from "../components/game/EndOverlay";
import DefensePanel from "../components/game/DefensePanel";
import ResolutionBanner from "../components/game/ResolutionBanner";
import "../components/game/game.css";

/** Partie contre l'ordinateur. Même interface que le jeu multijoueur. */
export default function GamePage({ deckHumain, deckOrdi, onBack, onReplay }) {
  const {
    gameState,
    myKey,
    myState,
    opponentState,
    isMyTurn,
    isAttackPhase,
    isResolutionPhase,
    isDefending,
    monTerrain,
    terrainAdversaire,
    fieldAttack,
    fieldDefense,
    attackerAtk,
    resolutionData,
    compte,
    infoMessage,
    handleChooseCard,
    handleBlock,
    handleEncaisser,
  } = useSoloGame(deckHumain, deckOrdi);

  const partieTerminee = gameState.status === "terminee" && !isResolutionPhase;

  const tourAdversaire =
    !isResolutionPhase && !isDefending && !isMyTurn && isAttackPhase
      ? "Tour de l'ordinateur..."
      : null;

  const messageAAfficher = tourAdversaire ?? infoMessage;

  return (
    <div className="game">
      {partieTerminee && (
        <EndOverlay
          gagnantFinal={gameState.resultat?.gagnant}
          myKey={myKey}
          raisonFin={gameState.resultat?.raison ?? null}
          pvMoi={myState.pv}
          pvAdv={opponentState.pv}
          onBack={onBack}
          onReplay={onReplay}
        />
      )}

      <Hand cards={terrainAdversaire} selectedCard={null} setSelectedCard={() => {}} />

      <Oponent
        oponent={{
          name: "Ordinateur",
          image: "",
          pv: opponentState.pv,
          cards: opponentState.deck.length,
        }}
      />

      <Field oponentPlayedCard={fieldAttack} playerPlayedCard={fieldDefense} />

      {messageAAfficher && <div className="game-msg">{messageAAfficher}</div>}

      {isDefending && <DefensePanel onEncaisser={handleEncaisser} />}

      {isResolutionPhase && resolutionData && (
        <ResolutionBanner message={resolutionData.message} compte={compte} />
      )}

      <Hand
        cards={monTerrain}
        selectedCard={null}
        attackerAtk={attackerAtk}
        setSelectedCard={
          isMyTurn && isAttackPhase ? handleChooseCard : isDefending ? handleBlock : () => {}
        }
      />

      <Player
        player={{
          name: "Toi",
          image: "",
          pv: myState.pv,
          cards: myState.deck.length,
          deck: myState.deck,
        }}
      />

      <ButtonBack onBack={onBack} />
    </div>
  );
}
