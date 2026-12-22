export default function DefensePanel({ onEncaisser }) {
  return (
    <div className="game-defense">
      <p>Choisis une carte pour bloquer, ou encaisse l'attaque.</p>
      <button onClick={onEncaisser}>Encaisser (-1 PV)</button>
    </div>
  );
}
