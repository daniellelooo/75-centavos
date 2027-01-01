// La taza roja que pasa de una historia a otra.
const TAZAS = "eternal.tazas.v1";
export function guardaTaza(id: string): void { try { const t = JSON.parse(localStorage.getItem(TAZAS) ?? "[]") as string[]; if (!t.includes(id)) localStorage.setItem(TAZAS, JSON.stringify([...t, id])); } catch { /* sin almacenamiento se juega igual */ } }
