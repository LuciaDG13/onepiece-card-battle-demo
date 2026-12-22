import { Container, Grid, Box } from "@mui/material";
import Card from "../components/cards/Card";

export default function DeckBuilder({ cards, selectedDeck, onToggleCard }) {

  return (
    <Container
      sx={{
        height: "min(42vh, 190px)",
        flexShrink: 0,
        width: "100%",
        overflowY: "auto",
        overflowX: "hidden",
        borderRadius: "12px",
        backgroundColor: "rgb(121, 40, 134)",
        boxSizing: "border-box",
        "--card-h": "96px",
        "--card-w": "73px",
      }}
    >
      <Box sx={{ my: 1, color: "white", fontSize: "13px" }}>
        Choisis 10 cartes parmi les 20. L'ordinateur jouera avec les 10 autres.
      </Box>
      <Grid container spacing={1}>
        {cards.map((card) => (
          <Grid item key={card.id}>
            <Card
              card={card}
              isSelected={selectedDeck.some((c) => c.id === card.id)}
              onClick={() => onToggleCard(card)}
            />
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}
