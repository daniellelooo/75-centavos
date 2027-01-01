import { beforeEach, describe, expect, it, vi } from "vitest";
import { inventario, nuestras } from "../src/privacidad/guardado";

const consultas: string[] = []; let borra = vi.fn(), sesion: string | null = "user_1";
vi.mock("@neondatabase/serverless", () => ({ neon: () => (t: TemplateStringsArray, ...v: unknown[]) => { consultas.push(t.join("?").replace(/\s+/g, " ").trim() + ` [${v.join(",")}]`); return Promise.resolve([{ alias: "ana-1234", nombre: "Ana", publico: true }]); } }));
vi.mock("@clerk/backend", () => ({ createClerkClient: () => ({ users: { deleteUser: (id: string) => borra(id), getUser: vi.fn() } }), verifyToken: () => (sesion ? Promise.resolve({ sub: sesion }) : Promise.reject(new Error("mal"))) }));

const llama = async (method: string, auth = "Bearer x") => {
  const { default: h } = await import("../api/perfil"); const r = { estado: 0, cuerpo: null as unknown };
  const res = { setHeader: () => res, status: (n: number) => { r.estado = n; return res; }, json: (b: unknown) => { r.cuerpo = b; return res; } };
  await h({ method, headers: auth ? { authorization: auth } : {}, query: {}, body: {} } as never, res as never); return r;
};

describe("borrar la cuenta", () => {
  beforeEach(() => { consultas.length = 0; borra = vi.fn().mockResolvedValue({}); sesion = "user_1"; });
  it("borra el perfil de quien pide y luego su cuenta, sin crear nada", async () => {
    const r = await llama("DELETE"); expect(r.estado).toBe(200); expect(consultas).toEqual(["delete from perfiles where user_id = ? [user_1]"]); expect(borra).toHaveBeenCalledExactlyOnceWith("user_1");
  });
  it("sin sesión no borra nada", async () => {
    expect((await llama("DELETE", "")).estado).toBe(401); sesion = null; expect((await llama("DELETE")).estado).toBe(401); expect(consultas).toEqual([]); expect(borra).not.toHaveBeenCalled();
  });
  it("si la cuenta no se puede borrar, lo dice", async () => { borra = vi.fn().mockRejectedValue(new Error("caído")); const r = await llama("DELETE"); expect(r.estado).toBe(502); expect((r.cuerpo as { error: string }).error).toContain("Prueba otra vez"); });
});

describe("lo guardado en el navegador", () => {
  const baul = (o: Record<string, string>) => ({ length: Object.keys(o).length, key: (i: number) => Object.keys(o)[i], getItem: (k: string) => o[k] ?? null });
  it("solo cuenta lo nuestro y lo nombra", () => {
    const b = baul({ "75centavos.save.v1": "x".repeat(2400), "eternal.diez-dias.v1": "{}", "eternal.dias.ajustes": "{}", "eternal.retos.v1": "{}", "eternal.caso.v1": "{}", __clerk_db: "secreto", otra: "1" });
    expect(nuestras(b)).toHaveLength(5); const q = inventario(b).map((c) => c.que);
    expect(q).toEqual(["Tu partida de 75 Centavos", "Tu partida de Diez días", "Ajustes de Diez días", "Los retos que has resuelto", "Tus casos del día"]); expect(inventario(b)[0].peso).toBe("2 mil letras");
  });
});
