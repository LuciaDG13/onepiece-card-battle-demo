import { useEffect, useState } from "react";
import "./App.css";

import LandscapeGuard from "./components/LandscapeGuard.jsx";
import Background from "./components/background/Background.jsx";
import LobbyContainer from "./components/lobby/LobbyContainer.jsx";
import DeckBuilder from "./pages/DeckBuilder.jsx";
import GamePage from "./pages/GamePage.jsx";
import { fetchCardsFromAPI } from "./services/apiService";
import { toggleCard, isDeckValid, MAX_DECK_SIZE } from "./utils/deckLogic";
import "./components/lobby/LobbyActions.css";

function melanger(tableau) {
  return [...tableau].sort(() => Math.random() - 0.5);
}

function App() {
  const [ecran, setEcran] = useState("accueil"); // accueil | deck | jeu
  const [cartes, setCartes] = useState([]);
  const [secours, setSecours] = useState(false);
  const [deck, setDeck] = useState([]);
  const [manche, setManche] = useState(0);

  useEffect(() => {
    let annule = false;
    fetchCardsFromAPI(20).then(({ cartes: c, secours: s }) => {
      if (!annule) {
        setCartes(c);
        setSecours(s);
      }
    });
    return () => {
      annule = true;
    };
  }, []);

  const deckOrdi = cartes.filter((c) => !deck.some((d) => d.id === c.id));
  const pret = cartes.length > 0;

  const retourMenu = () => {
    setDeck([]);
    setEcran("accueil");
  };

  return (
    <LandscapeGuard>
      {ecran === "jeu" ? (
        <GamePage
          key={manche}
          deckHumain={deck}
          deckOrdi={deckOrdi}
          onBack={retourMenu}
          onReplay={() => setManche((m) => m + 1)}
        />
      ) : (
        <>
          <Background />
          {ecran === "accueil" && (
            <LobbyContainer>
              <h2>One Piece Card Battle</h2>
              <p className="demo-intro">
                Version de démonstration : tu affrontes l'ordinateur, sans compte à créer.
                Chacun a 5 PV. À tour de rôle, on attaque avec une carte et l'autre défend
                avec une des siennes ou encaisse. Si l'ATK dépasse la DEF, le défenseur perd 1 PV.
              </p>
              <button className="lobby-button" disabled={!pret} onClick={() => setEcran("deck")}>
                {pret ? "Composer mon deck" : "Chargement des cartes..."}
              </button>
              <p className="demo-note">
                Projet scolaire sans but commercial. Les visuels One Piece appartiennent à leurs ayants droit.
              </p>
            </LobbyContainer>
          )}
          {ecran === "deck" && (
            <LobbyContainer wide>
              <DeckBuilder
                cards={cartes}
                selectedDeck={deck}
                onToggleCard={(card) => setDeck((d) => toggleCard(card, d))}
              />
              {secours && (
                <p className="demo-note">
                  Les cartes One Piece n'ont pas pu être chargées : voici des cartes de remplacement.
                </p>
              )}
              <p className="deck-count">
                Mon Deck ({deck.length}/{MAX_DECK_SIZE})
              </p>
              <div className="lobby-row">
                <button
                  className="lobby-button"
                  onClick={() => setDeck(melanger(cartes).slice(0, MAX_DECK_SIZE))}
                >
                  Deck aléatoire
                </button>
                <button
                  className="lobby-button"
                  disabled={!isDeckValid(deck)}
                  onClick={() => {
                    setManche((m) => m + 1);
                    setEcran("jeu");
                  }}
                >
                  Lancer la partie
                </button>
                <button className="lobby-button lobby-button-leave" onClick={retourMenu}>
                  Retour
                </button>
              </div>
            </LobbyContainer>
          )}
        </>
      )}
    </LandscapeGuard>
  );
}

export default App;
