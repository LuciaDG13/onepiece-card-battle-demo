import "./Minicard.css";

export default function Minicard({ minicard }) {
   return (
       <div className="minicard">

           <img
               src={minicard.image}
               alt={minicard.name}
               className="minicard-image"
           />

       </div>
   );
}
