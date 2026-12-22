import { filtrerCartesPersonnages, formaterCarte } from "../utils/deckLogic";

const NOMBRE_CARTES = 20;

const statAleatoire = () => Math.floor(Math.random() * 10) + 1;

/** Cartes de secours (inventées, sans lien avec la licence) si l'API est injoignable. */
const NOMS_SECOURS = [
  "Capitaine Brume", "Vigie Corail", "Cuistot Tempête", "Navigatrice Écume", "Forgeron Ancre",
  "Archère Mousson", "Timonier Récif", "Médecin Algue", "Acrobate Hune", "Sentinelle Phare",
  "Pilote Embrun", "Matelot Cormoran", "Tireur Houle", "Artisane Voile", "Mousse Étoile",
  "Éclaireur Falaise", "Gardienne Marée", "Cartographe Dune", "Rôdeur Lagon", "Quartier-maître Grain",
];

function imageSecours(nom, index) {
  const teinte = (index * 47) % 360;
  const initiales = nom.split(" ").map((m) => m[0]).join("");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="hsl(${teinte},55%,35%)"/><stop offset="1" stop-color="hsl(${(teinte + 50) % 360},60%,18%)"/>` +
    `</linearGradient></defs><rect width="300" height="420" fill="url(#g)"/>` +
    `<text x="150" y="222" font-family="Georgia,serif" font-size="72" fill="rgba(255,255,255,.85)" text-anchor="middle">${initiales}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

export function cartesDeSecours(count = NOMBRE_CARTES) {
  return NOMS_SECOURS.slice(0, count).map((nom, i) => ({
    id: `secours-${i + 1}`,
    name: nom,
    image: imageSecours(nom, i),
    attack: statAleatoire(),
    defense: statAleatoire(),
  }));
}

/**
 * Récupère 20 personnages de l'extension OP-01 via l'API publique optcgapi.com.
 * Les stats ATK/DEF (1 à 10) sont tirées au hasard à chaque visite : pas de base de données.
 * Si l'API ne répond pas, on utilise des cartes de secours inventées.
 */
export const fetchCardsFromAPI = async (count = NOMBRE_CARTES) => {
  try {
    const response = await fetch("https://optcgapi.com/api/sets/OP-01/");
    if (!response.ok) throw new Error("Erreur API");
    const data = await response.json();

    const cartes = filtrerCartesPersonnages(data)
      .sort(() => Math.random() - 0.5)
      .slice(0, count)
      .map((card) => formaterCarte(card, { atk: statAleatoire(), def: statAleatoire() }));

    if (cartes.length < count) throw new Error("Pas assez de cartes");
    return { cartes, secours: false };
  } catch (err) {
    console.warn("API indisponible, cartes de secours utilisées.", err);
    return { cartes: cartesDeSecours(count), secours: true };
  }
};
