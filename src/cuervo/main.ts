import "./ui/ui.css";
import "@fontsource/cabin/latin-400.css"; import "@fontsource/cabin/latin-600.css"; import "@fontsource/cabin/latin-700.css"; import "@fontsource/bowlby-one/latin-400.css";
import * as THREE from "three";
import { biblioteca } from "./escenas/biblioteca";
import { llegada, nevada } from "./escenas/llegada";
import { GENTE, type Quien } from "./gente";
import { Libro, TOMAS } from "./papel/libro";
import { Muneco } from "./papel/muneco";

const lz = document.getElementById("mundo") as HTMLCanvasElement;
await Promise.all(["700 20px Cabin", "600 20px Cabin", "400 20px 'Bowlby One'"].map((f) => document.fonts.load(f)));
const L = new Libro(lz); L.arranca();
const a = llegada(L.c, { n: 1 }), todos: Record<string, Muneco> = {}; let x = -4.1; for (const q of Object.keys(GENTE) as Quien[]) { todos[q] = new Muneco(L.c, GENTE[q]).entra(a.pl, x, 1.5); x += 1.64; }
L.prepara(a.pl); void L.va(TOMAS.general, 0); await L.pasa(a.pl, 0.01);
(window as unknown as { J: unknown }).J = { L, a, todos, THREE, TOMAS, biblioteca, llegada, nevada };
