// Cámara lenta: graba un programa del jugador línea a línea para poder verlo después con calma.
// Corre en un Worker propio con tiempo límite; si el programa no termina nunca, se corta y se enseña hasta ahí.

/** Una variable a la vista: su nombre, lo que guarda (en corto) y de quién es ("programa", "duracion()", "bucle", "máquina"). */
export interface Cajon { nombre: string; valor: string; ambito: string; nuevo?: boolean; cambio?: boolean }
/** Lo que se decide en esa línea: una condición que se cumple o no, una función que entra o devuelve, una espera. */
export interface Nota { tipo: "si" | "no" | "entra" | "devuelve" | "vuelta" | "espera" | "lanza" | "cae"; texto: string; de?: string }
/** Cómo queda todo justo después de correr una línea. */
export interface Momento { linea: number; cajones: Cajon[]; /** líneas de salida que ya se imprimieron */ salida: number; nota?: Nota; /** la cuenta o la condición de esa línea con los valores puestos: `23 < 6` */ vale?: string }
export interface Grabacion { momentos: Momento[]; salida: string[]; /** los datos de la máquina antes de la primera línea */ inicio?: Cajon[]; error?: string; lineaError?: number; cortada?: boolean }

export interface OpcionesPasos {
  /** Código que corre antes y no se enseña, pero cuyas variables sí se ven. */
  previo?: string;
  /** Variables prestadas. Las funciones no caben en un Worker: para esas, usa `mision`. */
  globals?: Record<string, unknown>;
  /** La página de prueba en las misiones de DOM. */
  html?: string;
  async?: boolean;
  /** Momentos como mucho (600); al llegar, se corta. */
  maximo?: number;
  /** Lo que hace una persona después (`__click("#boton")`): no se enseña, pero los oyentes que despierta sí se graban. */
  accion?: string;
  /** Toma de una misión sus datos prestados, su página y si es asíncrona. `caso`: cuál de sus pruebas (0). */
  mision?: { id: string; historia?: string; caso?: number };
}

const LIMITE = 1800, LIMITE_ASYNC = 6000;

/** Corre el código instrumentado en un Worker con tiempo límite. */
export function grabar(codigo: string, o: OpcionesPasos = {}): Promise<Grabacion> {
  return new Promise((ok) => {
    const w = new Worker(new URL("./pasos.worker.ts", import.meta.url), { type: "module" });
    // el reloj empieza cuando el Worker ya cargó: en una máquina ocupada tarda más en arrancar que en correr
    let reloj = setTimeout(() => fin({ momentos: [], salida: [], cortada: true }), 12000);
    const fin = (g: Grabacion) => { clearTimeout(reloj); w.terminate(); ok(g); };
    w.onmessage = (e: MessageEvent<Grabacion | "listo">) => {
      if (e.data !== "listo") return fin(e.data);
      clearTimeout(reloj); reloj = setTimeout(() => fin({ momentos: [], salida: [], cortada: true }), o.async || o.mision ? LIMITE_ASYNC : LIMITE);
      w.postMessage({ codigo, ...o });
    };
    w.onerror = () => fin({ momentos: [], salida: [], error: "No se pudo grabar el programa." });
  });
}
