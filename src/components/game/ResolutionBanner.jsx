export default function ResolutionBanner({ message, compte }) {
  return (
    <div className="game-msg">
      <p><strong>{message}</strong></p>
      {compte > 0 && <p className="game-msg-count">Suite dans {compte} s</p>}
    </div>
  );
}
