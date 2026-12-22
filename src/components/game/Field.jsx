import "./Field.css";
import Card from "../cards/Card";
import {Paper, Typography, Box} from "@mui/material";

export default function Field({ oponentPlayedCard, playerPlayedCard }) {

    let winner = null;

    if (oponentPlayedCard && playerPlayedCard) {
        winner = oponentPlayedCard.attack > playerPlayedCard.defense ? "oponent" : "player";
    }

    return (
        <Paper className="field" sx={{backgroundColor: "transparent",backgroundImage: "none"}}>

            <Box className="card-wrapper-oponent">
                {oponentPlayedCard && (
                    <Card
                        card={oponentPlayedCard}
                        isWinner={winner === "oponent"}
                    />
                )}
            </Box>

            <Box className="card-wrapper-player">
                {playerPlayedCard && (
                    <Card
                        card={playerPlayedCard}
                        isWinner={winner === "player"}
                    />
                )}
            </Box>

        </Paper>
    );
}