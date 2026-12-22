import "./oponent.css";

import {Paper, Typography, Avatar, Box} from "@mui/material";

export default function Oponent({ oponent }) {
    return (
        <Paper className="oponent" elevation = {3}>

            <Typography className="oponent-name">
                {oponent.name}
            </Typography>

            <Avatar
                src={oponent.image}
                alt={oponent.name}
                className="oponent-image"
            />

            <Box className="oponent-infos">
                <Typography className="oponent-pv">
                    PV : {"♥".repeat(oponent.pv)}
                </Typography>

                <Typography className="oponent-cards">
                    Cartes restantes : {oponent.cards}
                </Typography>
            </Box>

        </Paper>
    );
}