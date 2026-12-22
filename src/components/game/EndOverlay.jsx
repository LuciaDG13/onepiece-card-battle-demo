export default function EndOverlay({ gagnantFinal, raisonFin, myKey, pvMoi, pvAdv, onBack, onReplay }) {

  let titre = "";
  let sousTitre = "";
  let couleurTitre = "#fff";

  if (gagnantFinal === "nul") {
    titre = " Match nul";
    couleurTitre = "#f0c040";
    if (raisonFin === "double_ko") {
      sousTitre = "Les deux joueurs sont tombés à 0 PV en même temps !";
    } else if (raisonFin === "plus_de_cartes") {
      sousTitre = "Plus aucune carte sur le terrain des deux côtés.";
    } else {
      sousTitre = "Égalité parfaite.";
    }
  } else if (gagnantFinal === myKey) {
    titre = " Victoire !";
    couleurTitre = "#4caf50";
    if (raisonFin === "pv") {
      sousTitre = "Tu as réduit les PV de ton adversaire à 0 !";
    } else if (raisonFin === "plus_de_cartes") {
      sousTitre = "Ton adversaire n'a plus de cartes à jouer.";
    } else {
      sousTitre = "Bien joué !";
    }
  } else {
    titre = "Défaite...";
    couleurTitre = "#ef5350";
    if (raisonFin === "pv") {
      sousTitre = "Tes PV sont tombés à 0.";
    } else if (raisonFin === "plus_de_cartes") {
      sousTitre = "Tu n'as plus de cartes à jouer.";
    } else {
      sousTitre = "Meilleure chance la prochaine fois.";
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.8)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: "#1a1a2e",
          border: "2px solid #444",
          borderRadius: "16px",
          padding: "2.5rem 3rem",
          textAlign: "center",
          color: "#fff",
          minWidth: "280px",
          display: "flex",
          flexDirection: "column",
          gap: "0.8rem",
        }}
      >
        <p style={{ fontSize: "2rem", margin: 0, fontWeight: "bold", color: couleurTitre }}>
          {titre}
        </p>

        <p style={{ fontSize: "0.9rem", margin: 0, color: "#aaa" }}>
          {sousTitre}
        </p>

        <div style={{ borderTop: "1px solid #444", paddingTop: "0.8rem" }}>
          <p style={{ fontSize: "0.75rem", color: "#888", margin: "0 0 0.8rem" }}>
            PV finaux — Toi : {pvMoi} · Adversaire : {pvAdv}
          </p>
          {onReplay && (
            <button
              onClick={onReplay}
              style={{
                padding: "0.6rem 1.5rem",
                background: "#f0c040",
                color: "#1a1a1a",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "0.9rem",
                marginRight: "0.6rem",
              }}
            >
              Rejouer
            </button>
          )}
          <button
            onClick={onBack}
            style={{
              padding: "0.6rem 1.5rem",
              background: "#4a90d9",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: "0.9rem",
            }}
          >
            Retour au menu
          </button>
        </div>
      </div>
    </div>
  );
}