import "./player.css";
import Deck from "../deck/Deck";
import { Paper, Typography, Box, Avatar } from "@mui/material";

export default function Player({ player }) {
  return (
    <Paper className="player" elevation={0}>
      <Typography className="player-name" title={player.name}>{player.name}</Typography>
      <Avatar src={player.image} alt={player.name} className="player-image" />
      <Box className="player-infos">
        <Typography className="player-hp">PV : {"♥".repeat(player.pv)}</Typography>
        <Typography className="player-cards">Cartes restantes : {player.cards}</Typography>
      </Box>
      <Deck deck={player.deck} />
    </Paper>
  );
}
