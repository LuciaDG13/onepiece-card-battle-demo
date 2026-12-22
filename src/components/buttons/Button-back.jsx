import "./Button-back.css";

export default function ButtonBack({ onBack }) {
  const handleClick = () => {
    if (window.confirm("Quitter la partie en cours ?")) onBack();
  };
  return (
    <button className="button-back" onClick={handleClick} aria-label="Quitter la partie" title="Quitter la partie">
      ←
    </button>
  );
}
