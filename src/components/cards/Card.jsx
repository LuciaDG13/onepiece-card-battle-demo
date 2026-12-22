import "./Card.css";

export default function Card({ card, isSelected, isWinner, onClick }) {
   return (
        <div
            className={isSelected ? "card cardselected" : "card"}
            onClick={onClick}
        >
           {isWinner && <p className="crown">👑</p>}

           <h3 className="card-title">{card.name}</h3>

           <img
               src={card.image}
               alt={card.name}
               className="card-image"
           />

           <div className="card-stats">
               <p>ATK: {card.attack}</p>
               <p>DEF: {card.defense}</p>
           </div>
       </div>
   );
}