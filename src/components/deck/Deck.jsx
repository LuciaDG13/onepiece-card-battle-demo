import "./deck.css";
import Minicard from "../cards/Minicard";

export default function Deck({ deck }) {
   return (
       <div className="deck">

            {deck.map((card) => (
                <Minicard
                    key={card.id}
                    minicard={card}
                />
            ))}

       </div>
   );
}