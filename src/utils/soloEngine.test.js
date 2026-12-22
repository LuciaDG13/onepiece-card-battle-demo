import { describe, it, expect } from "vitest";
import {
  HUMAIN, ORDI, creerPartie, lancerAttaque, resoudre, finResolution,
  choixAttaqueOrdi, choixDefenseOrdi,
} from "./soloEngine";

const carte = (id, attack, defense) => ({ id: String(id), name: `C${id}`, attack, defense });
const deck = (prefixe, n = 10) =>
  Array.from({ length: n }, (_, i) => carte(`${prefixe}${i}`, (i % 10) + 1, ((i * 3) % 10) + 1));

describe("creerPartie", () => {
  it("5 PV, 3 cartes au terrain, 7 en deck, phase attaque", () => {
    const e = creerPartie(deck("a"), deck("b"));
    for (const k of [HUMAIN, ORDI]) {
      expect(e[k].pv).toBe(5);
      expect(e[k].terrain).toHaveLength(3);
      expect(e[k].deck).toHaveLength(7);
    }
    expect(e.phase).toBe("attaque");
    expect(e.status).toBe("in_game");
  });
  it("respecte le premier joueur imposé", () => {
    expect(creerPartie(deck("a"), deck("b"), ORDI).joueurActif).toBe(ORDI);
  });
});

describe("combat", () => {
  const base = () => {
    const e = creerPartie(deck("a"), deck("b"), HUMAIN);
    e[HUMAIN].terrain = [carte("h1", 8, 2), carte("h2", 3, 3), carte("h3", 5, 5)];
    e[ORDI].terrain = [carte("o1", 4, 6), carte("o2", 7, 1), carte("o3", 2, 2)];
    return e;
  };

  it("refuse une carte qui n'est pas sur le terrain", () => {
    const e = base();
    expect(lancerAttaque(e, carte("zzz", 9, 9))).toBe(e);
  });

  it("ATK > DEF : le défenseur perd 1 PV, les deux cartes quittent le terrain", () => {
    let e = lancerAttaque(base(), base()[HUMAIN].terrain[0]);
    expect(e.phase).toBe("defense");
    e = resoudre(e, e[ORDI].terrain.find((c) => c.id === "o2"));
    expect(e[ORDI].pv).toBe(4);
    expect(e[HUMAIN].pv).toBe(5);
    expect(e.resolution.message).toBe("Ch1 bat Co2 : -1 PV");
    expect(e[ORDI].terrain.some((c) => c.id === "o2")).toBe(false);
    expect(e[HUMAIN].terrain.some((c) => c.id === "h1")).toBe(false);
    expect(e[HUMAIN].terrain).toHaveLength(3);
    expect(e[ORDI].terrain).toHaveLength(3);
    expect(e.joueurActif).toBe(ORDI);
    expect(e.phase).toBe("resolution");
  });

  it("ATK = DEF : le défenseur résiste", () => {
    let e = base();
    const att = e[HUMAIN].terrain[1]; // 3/3
    e[ORDI].terrain[0] = carte("o1", 4, 3);
    e = resoudre(lancerAttaque(e, att), e[ORDI].terrain[0]);
    expect(e[ORDI].pv).toBe(5);
    expect(e.resolution.message).toContain("résiste");
  });

  it("encaisser : -1 PV, seule la carte attaquante quitte le terrain", () => {
    let e = base();
    e = resoudre(lancerAttaque(e, e[HUMAIN].terrain[0]), null);
    expect(e[ORDI].pv).toBe(4);
    expect(e.resolution.message).toContain("Attaque directe");
    expect(e[HUMAIN].terrain.some((c) => c.id === "h1")).toBe(false);
    expect(e[ORDI].terrain.map((c) => c.id)).toEqual(expect.arrayContaining(["o1", "o2", "o3"]));
  });

  it("les rôles s'échangent après la résolution", () => {
    let e = base();
    e = finResolution(resoudre(lancerAttaque(e, e[HUMAIN].terrain[0]), null));
    expect(e.phase).toBe("attaque");
    expect(e.joueurActif).toBe(ORDI);
    expect(e.carteAttaquante).toBeNull();
  });

  it("fin de partie à 0 PV", () => {
    let e = base();
    e[ORDI].pv = 1;
    e = resoudre(lancerAttaque(e, e[HUMAIN].terrain[0]), null);
    expect(e.status).toBe("terminee");
    expect(e.resultat).toEqual({ gagnant: HUMAIN, raison: "pv" });
  });

  it("défaite si l'humain tombe à 0 PV", () => {
    let e = base();
    e.joueurActif = ORDI;
    e[HUMAIN].pv = 1;
    e = resoudre(lancerAttaque(e, e[ORDI].terrain[1]), null);
    expect(e.resultat).toEqual({ gagnant: ORDI, raison: "pv" });
  });

  it("plus de cartes : celui qui n'en a plus perd", () => {
    let e = base();
    e[HUMAIN].terrain = [carte("h1", 8, 2)];
    e[HUMAIN].deck = [];
    e = resoudre(lancerAttaque(e, e[HUMAIN].terrain[0]), e[ORDI].terrain[0]);
    expect(e.resultat).toEqual({ gagnant: ORDI, raison: "plus_de_cartes" });
  });

  it("ignore les actions hors phase ou après la fin", () => {
    const e = base();
    expect(resoudre(e, null)).toBe(e);
    expect(finResolution(e)).toBe(e);
  });
});

describe("choix de l'ordinateur", () => {
  const e = creerPartie(deck("a"), deck("b"), ORDI);
  it("attaque avec une carte de son terrain", () => {
    for (let i = 0; i < 30; i++) {
      expect(e[ORDI].terrain.map((c) => c.id)).toContain(choixAttaqueOrdi(e).id);
    }
  });
  it("défense : encaisse (null) ou bloque avec une carte de son terrain", () => {
    expect(choixDefenseOrdi(e, () => 0.1)).toBeNull();
    expect(e[ORDI].terrain.map((c) => c.id)).toContain(choixDefenseOrdi(e, () => 0.9).id);
  });
});

describe("parties simulées entièrement au hasard", () => {
  it("1000 parties se terminent toujours, sans état incohérent", () => {
    const stats = { humain: 0, ordi: 0, nul: 0, maxTours: 0 };
    for (let g = 0; g < 1000; g++) {
      let e = creerPartie(deck("a"), deck("b"));
      let tours = 0;
      while (e.status === "in_game") {
        const att = e.joueurActif;
        const def = att === HUMAIN ? ORDI : HUMAIN;
        e = lancerAttaque(e, e[att].terrain[Math.floor(Math.random() * e[att].terrain.length)]);
        expect(e.phase).toBe("defense");
        const t = e[def].terrain;
        e = resoudre(e, Math.random() < 0.5 ? null : t[Math.floor(Math.random() * t.length)]);
        e = finResolution(e);
        tours++;
        expect(tours).toBeLessThan(200);
        for (const k of [HUMAIN, ORDI]) {
          expect(e[k].terrain.length).toBeLessThanOrEqual(3);
          const ids = [...e[k].terrain, ...e[k].deck].map((c) => c.id);
          expect(new Set(ids).size).toBe(ids.length);
        }
      }
      const gagnant = e.resultat.gagnant;
      stats[gagnant === HUMAIN ? "humain" : gagnant === ORDI ? "ordi" : "nul"]++;
      stats.maxTours = Math.max(stats.maxTours, tours);
    }
    console.log("Bilan 1000 parties aléatoires :", stats);
    expect(stats.humain + stats.ordi + stats.nul).toBe(1000);
  });
});
