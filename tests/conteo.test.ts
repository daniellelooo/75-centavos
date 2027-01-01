import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MISSIONS } from "../src/game/missions";
import { embudo, marcas, ejemplo } from "../src/cifras/embudo";

const consultas: string[] = []; let sesion: string | null = "user_yo";
vi.mock("@neondatabase/serverless", () => ({ neon: () => (t: TemplateStringsArray, ...v: unknown[]) => { consultas.push(t.join("?").replace(/\s+/g, " ").trim() + ` [${v.join(",")}]`); return Promise.resolve([{ juego: "medianoche", hito: "m1", n: 3 }]); } }));
vi.mock("@clerk/backend", () => ({ createClerkClient: () => ({}), verifyToken: () => (sesion ? Promise.resolve({ sub: sesion }) : Promise.reject(new Error("no"))) }));

describe("el aviso del navegador", () => {
  let baul: Record<string, string>, enviados: string[], nav: Record<string, unknown>;
  const conteo = async () => { vi.resetModules(); return import("../src/shared/conteo"); };
  beforeEach(() => {
    baul = {}; enviados = []; nav = { sendBeacon: (_: string, b: { t: string }) => { enviados.push(b.t); return true; } };
    vi.stubEnv("PROD", true); vi.stubGlobal("location", { hostname: "eternal.example" }); vi.stubGlobal("navigator", nav);
    vi.stubGlobal("Blob", class { t: string; constructor(p: string[]) { this.t = p.join(""); } });
    vi.stubGlobal("localStorage", { getItem: (k: string) => baul[k] ?? null, setItem: (k: string, v: string) => { baul[k] = v; } });
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
  const hitos = () => enviados.map((s) => (JSON.parse(s) as { h: string }).h);

  it("avisa al empezar y una vez por misión, sin nada más", async () => {
    const { avanza, empieza } = await conteo(); empieza("75-centavos"); empieza("75-centavos"); avanza("75-centavos", 0); avanza("75-centavos", 1); avanza("75-centavos", 1); avanza("75-centavos", 2);
    expect(enviados).toEqual(['{"j":"75-centavos","h":"empieza"}', '{"j":"75-centavos","h":"m1"}', '{"j":"75-centavos","h":"m2"}']);
  });
  it("abrir la portada y cerrarla no es empezar", async () => { const { avanza } = await conteo(); avanza("diez-dias", 0); avanza("diez-dias", 0); expect(enviados).toEqual([]); expect(baul).toEqual({}); });
  it("si un juego olvida avisar que empezó, se sabe al pasar la primera", async () => { const { avanza } = await conteo(); avanza("diez-dias", 0); avanza("diez-dias", 1); expect(hitos()).toEqual(["empieza", "m1"]); });
  it("continuar una partida de antes no es empezar", async () => { const { avanza, empieza } = await conteo(); empieza("medianoche", 4); avanza("medianoche", 5); expect(hitos()).toEqual(["m5"]); });
  it("empezar de nuevo no suma otra vez", async () => { const { avanza, empieza } = await conteo(); for (const n of [0, 1, 2, 0, 1, 2, 3]) { if (!n) empieza("medianoche"); avanza("medianoche", n); } expect(hitos()).toEqual(["empieza", "m1", "m2", "m3"]); });
  it("una partida que llega de otro lado es el punto de partida", async () => { const { avanza } = await conteo(); avanza("la-consulta", 7); avanza("la-consulta", 8); expect(hitos()).toEqual(["m8"]); });
  it("una partida terminada que baja de la cuenta no cuenta como final", async () => { const { avanza, empieza } = await conteo(); empieza("la-consulta"); avanza("la-consulta", 12, true); avanza("la-consulta", 12, true); expect(hitos()).toEqual(["empieza"]); });
  it("el final se avisa una vez", async () => { const { avanza, empieza } = await conteo(); empieza("diez-dias"); for (let n = 0; n <= 12; n++) avanza("diez-dias", n); avanza("diez-dias", 12, true); avanza("diez-dias", 12, true); expect(hitos().filter((h) => h === "fin")).toHaveLength(1); expect(hitos()).toHaveLength(14); });
  it("el teléfono se avisa una vez por juego", async () => { const { desdeTelefono } = await conteo(); desdeTelefono("75-centavos"); desdeTelefono("75-centavos"); desdeTelefono("otra-cosa"); expect(hitos()).toEqual(["telefono"]); });
  it("no avisa en local, ni apagado, ni si el navegador pide que no", async () => {
    const c = await conteo(); c.ponConteo(false); c.empieza("medianoche"); expect(c.cuenta()).toBe(false); c.ponConteo(true); nav.globalPrivacyControl = true; c.avanza("medianoche", 1); nav.globalPrivacyControl = false; nav.doNotTrack = "1"; c.avanza("medianoche", 2); nav.doNotTrack = null;
    vi.stubGlobal("location", { hostname: "localhost" }); c.avanza("medianoche", 3); expect(enviados).toEqual([]);
  });
  it("sin dónde recordar, no cuenta", async () => { vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => { throw new Error("lleno"); } }); const { avanza, empieza } = await conteo(); empieza("medianoche"); empieza("medianoche"); avanza("medianoche", 1); expect(enviados).toEqual([]); });
  it("sabe cuántas misiones tiene cada juego", async () => {
    const { MISIONES } = await conteo(); expect(MISIONES["75-centavos"]).toBe(MISSIONS.length);
    for (const id of ["diez-dias", "la-consulta", "codigo-cuervo", "medianoche"]) expect(MISIONES[id], id).toBe(((await import(`../src/stories/${id}/content.ts`)) as { CONTENT: { missions: unknown[] } }).CONTENT.missions.length);
  });
});

describe("el servidor", () => {
  const llama = async (o: { method: string; body?: unknown; query?: Record<string, string>; headers?: Record<string, string> }) => {
    const { default: h } = await import("../api/pasos"), r = { estado: 0, cuerpo: null as unknown }, res = { setHeader: () => res, status: (n: number) => { r.estado = n; return res; }, json: (b: unknown) => { r.cuerpo = b; return res; }, end: () => res };
    await h({ headers: {}, query: {}, ...o } as never, res as never); return r;
  };
  beforeEach(() => { consultas.length = 0; sesion = "user_yo"; vi.stubEnv("VERCEL_ENV", "production"); vi.stubEnv("CIFRAS_DE", "user_otro, user_yo"); });
  afterEach(() => { vi.unstubAllEnvs(); });

  it("suma uno a la casilla de hoy y no guarda nada de quien avisa", async () => {
    const r = await llama({ method: "POST", body: { j: "75-centavos", h: "m5", correo: "x@y.z" }, headers: { "x-forwarded-for": "1.2.3.4", "user-agent": "algo" } });
    expect(r.estado).toBe(204); expect(consultas).toHaveLength(1); expect(consultas[0]).toMatch(/^insert into pasos \(dia, juego, hito, n\) values \(\?, \?, \?, 1\) on conflict \(dia, juego, hito\) do update set n = pasos\.n \+ 1 \[\d{4}-\d\d-\d\d,75-centavos,m5\]$/);
  });
  it("solo acepta casillas que existen", async () => {
    for (const body of [{ j: "75-centavos", h: "m31" }, { j: "medianoche", h: "m13" }, { j: "medianoche", h: "m0" }, { j: "medianoche", h: "m01" }, { j: "otro", h: "m1" }, { j: "medianoche", h: "fin; drop table pasos" }, {}, null, "{roto"]) expect((await llama({ method: "POST", body })).estado, JSON.stringify(body)).toBe(400);
    expect((await llama({ method: "POST", body: { j: "medianoche", h: "m1" }, headers: { "sec-fetch-site": "cross-site" } })).estado).toBe(403); expect(consultas).toEqual([]);
  });
  it("una vista previa no suma", async () => { vi.stubEnv("VERCEL_ENV", "preview"); expect((await llama({ method: "POST", body: { j: "medianoche", h: "m1" } })).estado).toBe(204); expect(consultas).toEqual([]); });
  it("las cifras solo las ve quien está en la lista", async () => {
    const auth = { authorization: "Bearer x" }; expect((await llama({ method: "GET" })).estado).toBe(401);
    sesion = "user_curioso"; const no = await llama({ method: "GET", headers: auth }); expect(no.estado).toBe(403); expect(no.cuerpo).toMatchObject({ id: "user_curioso" });
    sesion = "user_yo"; vi.stubEnv("CIFRAS_DE", ""); expect((await llama({ method: "GET", headers: auth })).estado).toBe(403); expect(consultas).toEqual([]);
    vi.stubEnv("CIFRAS_DE", "user_yo"); const si = await llama({ method: "GET", headers: auth, query: { dias: "7" } }); expect(si.estado).toBe(200); expect(si.cuerpo).toEqual({ filas: [{ juego: "medianoche", hito: "m1", n: 3 }] });
  });
  it("el día es el de Colombia", async () => { const { diaDe } = await import("../api/pasos"); expect(diaDe(Date.UTC(2027, 0, 2, 4, 59))).toBe("2027-01-01"); expect(diaDe(Date.UTC(2027, 0, 2, 5, 0))).toBe("2027-01-02"); });
});

describe("la escalera", () => {
  it("encuentra el escalón donde se va más gente", () => {
    const f = [["empieza", 20], ["m1", 17], ["m2", 9], ["m3", 8], ["fin", 2], ["telefono", 30]].map(([hito, n]) => ({ juego: "medianoche", hito: hito as string, n: n as number })), e = embudo([...f, { juego: "diez-dias", hito: "empieza", n: 99 }], "medianoche");
    expect(e).toMatchObject({ empiezan: 20, terminan: 2, telefono: 30, peor: 2 }); expect(e.pasos[2]).toEqual({ hito: "m2", n: 9, pierde: 8 }); expect(e.pasos).toHaveLength(13);
  });
  it("sin nadie no hay peor escalón, y si uno sube no es una pérdida", () => { expect(embudo([], "medianoche").peor).toBeNull(); const e = embudo([{ juego: "medianoche", hito: "empieza", n: 2 }, { juego: "medianoche", hito: "m1", n: 5 }], "medianoche"); expect(e.pasos[1].pierde).toBe(0); });
  it("las marcas del eje son redondas y cubren el máximo", () => { for (const m of [0, 1, 3, 4, 5, 9, 15, 41, 128, 999, 12345]) { const t = marcas(m); expect(t[0]).toBe(0); expect(t.at(-1)!).toBeGreaterThanOrEqual(m); expect(t.length).toBeLessThanOrEqual(7); expect(t.every(Number.isInteger)).toBe(true); } expect(marcas(128)).toEqual([0, 50, 100, 150]); });
  it("el ejemplo baja como debe", () => { const e = embudo(ejemplo(), "75-centavos"); expect(e.pasos.every((p, i) => !i || p.n <= e.pasos[i - 1].n)).toBe(true); expect(e.terminan).toBeGreaterThan(0); });
});
