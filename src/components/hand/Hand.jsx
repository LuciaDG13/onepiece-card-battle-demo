import "./hand.css";
import Card from "../cards/Card";
import {Box} from "@mui/material";

export default function Hand({ cards, selectedCard, setSelectedCard }) {
    return (
        <Box className="hand">
            {cards.map((card) => (
                <Box
                    key={card.id}
                    onClick={() => setSelectedCard(card)}
                >
                    <Card
                        card={card}
                        isSelected={selectedCard && selectedCard.id === card.id}
                    />
                </Box>
            ))}
        </Box>
    );
}