import "./LobbyContainer.css";

export default function LobbyContainer({ children, wide }) {
  return <div className={wide ? "lobby-container lobby-wide" : "lobby-container"}>{children}</div>;
}
