import { useEffect, useState } from "react";

const overlayStyle = {
  position: "fixed",
  inset: 0,
  zIndex: 9999,
  background: "#16171d",
  color: "white",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "1rem",
  textAlign: "center",
  padding: "2rem",
  fontFamily: "system-ui, sans-serif",
};

const iconStyle = {
  fontSize: "3rem",
  animation: "rotate90 1.2s ease-in-out infinite alternate",
};

export default function LandscapeGuard({ children }) {
  const [isPortrait, setIsPortrait] = useState(
    () => window.matchMedia("(orientation: portrait)").matches
  );

  useEffect(() => {
    if (screen.orientation?.lock) {
      screen.orientation.lock("landscape").catch(() => {});
    }

    const mq = window.matchMedia("(orientation: portrait)");
    const handler = (e) => setIsPortrait(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  if (isPortrait) {
    return (
      <div style={overlayStyle}>
        <style>{`
          @keyframes rotate90 {
            from { transform: rotate(0deg); }
            to   { transform: rotate(90deg); }
          }
        `}</style>
        <p style={{ fontSize: "1.2rem", fontWeight: 500 }}>
          Tourne ton appareil en mode paysage pour une meilleure expérience de jeu !
        </p>
      </div>
    );
  }

  return children;
}
