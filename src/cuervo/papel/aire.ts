// Montar una página lleva un rato. Se hace a trozos, cediendo un cuadro cada pocos milisegundos, para que nada se trabe.
let t0 = 0;
export async function aire(ms = 7): Promise<void> { if (performance.now() - t0 < ms) return; await new Promise<void>((ok) => { const k = setTimeout(ok, 90); requestAnimationFrame(() => { clearTimeout(k); ok(); }); }); t0 = performance.now(); }
