/** Lo que el sitio guarda en el navegador, dicho en cristiano. */
const COSAS: [RegExp, string][] = [
  [/^75centavos\.save/, "Tu partida de 75 Centavos"], [/^75centavos\./, "Ajustes de 75 Centavos"],
  [/^eternal\.(diez-dias|dias)\.(?!ajustes)/, "Tu partida de Diez días"], [/^eternal\.dias\.ajustes/, "Ajustes de Diez días"],
  [/^eternal\.la-consulta\./, "Tu partida de La consulta"], [/^eternal\.tinta\./, "Ajustes de La consulta"],
  [/^eternal\.codigo-cuervo\./, "Tu partida de Código Cuervo"], [/^eternal\.cuervo\./, "Ajustes de Código Cuervo"],
  [/^eternal\.medianoche\./, "Tu partida de Medianoche"], [/^eternal\.poligono\./, "Ajustes de Medianoche"],
  [/^eternal\.retos\./, "Los retos que has resuelto"], [/^eternal\.caso\./, "Tus casos del día"], [/^eternal\.tazas\./, "Algo que encontraste por ahí"],
  [/^eternal\.conteo\./, "Qué misiones ya contamos"],
];
type Baul = Pick<Storage, "length" | "key" | "getItem">;
/** Solo las claves del sitio: las de la cuenta (Clerk) se van al cerrar sesión. */
export const nuestras = (b: Baul): string[] => Array.from({ length: b.length }, (_, i) => b.key(i)!).filter((k) => /^(eternal|75centavos)\./.test(k));
export function inventario(b: Baul): { que: string; peso: string }[] {
  const suma = new Map<string, number>();
  for (const k of nuestras(b)) { const que = COSAS.find(([r]) => r.test(k))?.[1] ?? "Otros ajustes"; suma.set(que, (suma.get(que) ?? 0) + k.length + (b.getItem(k)?.length ?? 0)); }
  return [...suma].map(([que, n]) => ({ que, peso: n < 1000 ? `${n} letras` : `${Math.round(n / 1000)} mil letras` }));
}
