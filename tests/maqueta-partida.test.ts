// Lo que se guarda de la maqueta: cierres a medias, escenas vistas y partida nueva.
import { beforeEach, describe, expect, it, vi } from "vitest";

const almacen = new Map<string, string>();
beforeEach(() => {
  almacen.clear(); vi.resetModules(); vi.stubGlobal("location", { search: "" });
  vi.stubGlobal("localStorage", { getItem: (k: string) => almacen.get(k) ?? null, setItem: (k: string, v: string) => void almacen.set(k, v), removeItem: (k: string) => void almacen.delete(k) });
});
const con = async (d: object) => { almacen.set("75centavos.save.v1", JSON.stringify({ version: 1, ...d })); return { ...(await import("../src/maqueta/game/progress")), ...(await import("../src/game/state")) }; };

describe("cierre de acto a medias", () => {
  it("se retoma si el acto está resuelto y su final no se vio", async () => { expect((await con({ done: 5, actIntro: 1, cierres: 0 })).porCerrar()).toBe(1); });
  it("también el último, aunque ya no queden misiones", async () => { expect((await con({ done: 30, actIntro: 6, cierres: 5 })).porCerrar()).toBe(6); });
  it("no molesta a mitad de acto, ni con el final visto, ni en partidas de antes", async () => {
    expect((await con({ done: 7, actIntro: 2, cierres: 1 })).porCerrar()).toBe(0); vi.resetModules();
    expect((await con({ done: 10, actIntro: 2, cierres: 2 })).porCerrar()).toBe(0); vi.resetModules();
    expect((await con({ done: 10, actIntro: 2 })).porCerrar()).toBe(0); vi.resetModules();
    expect((await con({ done: 0, cierres: 0 })).porCerrar()).toBe(0);
  });
});
describe("escenas y taza", () => {
  it("una escena anotada no vuelve a salir, y empezar de nuevo lo borra todo", async () => {
    const g = await con({ done: 10, cierres: 1 }); expect(g.vista("otro1")).toBe(false); g.anota("otro1"); g.anota("otro1");
    expect(JSON.parse(almacen.get("75centavos.save.v1")!).vistas).toEqual(["otro1"]); g.resetSave(); expect(g.vista("otro1")).toBe(false); expect(g.save.cierres).toBeUndefined();
  });
  it("la taza se suma a las de las otras historias, una sola vez y sin romperse con basura", async () => {
    const g = await con({}); almacen.set("eternal.tazas.v1", JSON.stringify(["diez-dias"])); expect(g.hayTaza()).toBe(false); g.guardaTaza(); g.guardaTaza();
    expect(JSON.parse(almacen.get("eternal.tazas.v1")!)).toEqual(["diez-dias", "75-centavos"]); almacen.set("eternal.tazas.v1", "{roto"); expect(g.hayTaza()).toBe(false);
  });
});
