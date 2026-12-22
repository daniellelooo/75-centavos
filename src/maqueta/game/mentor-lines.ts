// Lo que dicen los mentores mientras Sam practica: los mismos textos del juego actual (scenes/places.ts).
import type { MentorKey } from "../../game/mentors";
import type { Line } from "../../game/types";

export interface MentorTalk {
  done: string;
  next(title: string): string;
  early: string;
  /** Objetos de la casa que se pueden mirar, por el id del spot. */
  flavor: Record<string, { label: string; lines: Line[] }>;
}
export const MENTOR_TALK: Record<MentorKey, MentorTalk> = {
  margarita: {
    done: "Anda, vuelve con Ruth. Y saluda a Byte de mi parte.",
    next: (t) => `El siguiente se llama «${t}». Está en mi terminal. Si te atascas, pide una pista: no muerdo.`,
    early: "¿Ya te vas? Puedes volver cuando quieras, pero Ruth no te dará trabajo hasta que termines.",
    flavor: {
      piano: { label: "Piano", lines: [{ who: "sam", text: "Do, re, mi... y ahí se acaba mi repertorio." }, { who: "margarita", text: "Con escalas se empieza. Igual que con los bucles." }] },
      books: { label: "Estantería", lines: [{ who: "sam", text: "Manuales de FORTRAN, de COBOL, partituras de Chopin y una novela de Agatha Christie. Todo subrayado." }] },
      tea: { label: "Té", lines: [{ who: "sam", text: "Té de manzanilla. Todavía caliente." }] },
    },
  },
  gus: {
    done: "Misión cumplida. Dile a Ruth que Gus le manda saludos en veinte metros.",
    next: (t) => `Siguiente ejercicio: «${t}». Está en la computadora del escritorio. Cambio.`,
    early: "¿Cortas a medio contacto? Vuelve luego: Ruth no te dará trabajo sin terminar esto. Cambio.",
    flavor: {
      radio: { label: "Equipo de radio", lines: [{ who: "sam", text: "Una voz en japonés, luego pitidos. ¿Esto llega hasta Japón desde un garaje?" }, { who: "gus", text: "Con buena propagación, hasta la Antártida. Ayer hablé con un pingüino. Bueno, con un científico. Parecía un pingüino.", mood: "alegre" }] },
      qsl: { label: "Tarjetas QSL", lines: [{ who: "sam", text: "Tarjetas de Japón, Brasil, Finlandia... Cada una es una conversación por radio con alguien al otro lado del mundo." }] },
      bike: { label: "Bicicleta", lines: [{ who: "gus", text: "Esa la arreglé con una antena vieja. Frena regular, pero recibe onda corta." }] },
    },
  },
  rochy: {
    done: "Hemos terminado. Por fin. Vete antes de que me pidas otra cosa.",
    next: (t) => `«${t}». En la terminal de la izquierda. La de la derecha no: está compilando desde el martes.`,
    early: "¿Te vas? Bien. Digo... vuelve cuando quieras. Pero Kessler no te dará trabajo sin esto.",
    flavor: {
      terminal2: { label: "La otra terminal", lines: [{ who: "sam", text: "Pone COMPILANDO... 61%. ¿Desde cuándo?" }, { who: "rochy", text: "Desde el martes. No la toques. Ni la mires mucho.", mood: "serio" }] },
      pizza: { label: "Cajas de pizza", lines: [{ who: "sam", text: "Cinco cajas vacías. Una con una nota: \"no tirar, es arte\"." }] },
      manuales: { label: "Estanterías", lines: [{ who: "sam", text: "El manual de C de Kernighan y Ritchie, tres de UNIX, uno de LISP y una pila de cómics japoneses encima de todo." }] },
      servidores: { label: "Servidores", lines: [{ who: "sam", text: "¿Tienes dos armarios de servidores en el cuarto?" }, { who: "rochy", text: "Me los dio la universidad. Bueno, los iban a tirar. Calientan el cuarto gratis." }] },
      posteres: { label: "Pósteres", lines: [{ who: "sam", text: "Un robot gigante y una chica de ojos enormes. ¿Qué es esto?" }, { who: "rochy", text: "Anime. De Japón. Me llegan las cintas por correo, subtituladas por un tipo de Ohio.", mood: "alegre" }] },
    },
  },
};
