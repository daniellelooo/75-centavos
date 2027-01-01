// Acto 1 — "El descuadre" (agosto de 1986): variables, operaciones, textos, if y for.
import type { Mission } from "../types";
import type { RunOutput } from "../sandbox";
export const near = (a: unknown, b: number) => typeof a === "number" && Math.abs(a - b) < 1e-9;
export const logged = (o: RunOutput, s: string) => o.logs.some((l) => l.trim() === s);

// Patrones de conexión fijos (no aleatorios) para que la validación sea reproducible.
const NOCHES_A = [2, 3, 7, 9, 10, 14, 15, 16, 21, 23, 28, 29];
const NOCHES_B = [1, 5, 6, 12, 19, 22, 30];


export const ACT1: Mission[] = [
  {
    id: "m1",
    title: "La factura",
    concept: "Variables",
    phase: "dia",
    act: 1,
    giver: "ruth",
    clock: "09:15",
    briefing: [
      { who: "ruth", text: "Primer día de Sam en sistemas. Bienvenido al sótano, astrónomo." },
      { who: "ruth", text: "El laboratorio cobra cada segundo de computadora a quien la usa. La factura de agosto anda por aquí." },
      { who: "ruth", text: "Encuéntrala y anota el total en la terminal. La máquina olvida todo lo que no guardas en una variable." },
    ],
    lesson: {
      title: "Variables: etiquetas para recordar",
      body: "Una variable es un nombre que apunta a un valor. Se crea con `let`, el nombre, el signo `=` y el valor: `let cafes = 3;`. Ese `=` no significa \"igual\" como en matemáticas: significa \"guarda esto aquí\". Para ver un valor en la pantalla usa `console.log(...)`. Los decimales se escriben con punto, no con coma.",
      example: "let cafes = 3;\nconsole.log(cafes); // 3",
    },
    task: "Crea una variable llamada `facturado` con el total de la factura y muéstrala con `console.log`.",
    starter: "// Escribe tu código debajo de esta línea\n",
    borrowed: [],
    cases: [{ label: "factura de agosto", globals: () => ({}) }],
    capture: ["facturado"],
    check: ([o]) => {
      if (o.values.facturado === undefined && o.logs.some((l) => l.includes("undefined")))
        return { pass: false, feedback: "Creaste facturado, pero está vacía: la máquina imprime undefined. Dale el total de la factura: let facturado = ... (el número va después del =)." };
      if (o.values.facturado === undefined)
        return { pass: false, feedback: "No encuentro ninguna variable llamada facturado. Créala con let facturado = ..." };
      if (typeof o.values.facturado === "string")
        return { pass: false, feedback: "facturado guarda un texto, no un número: va entre comillas. Quítaselas: let facturado = 2387.50;" };
      if (!near(o.values.facturado, 2387.5))
        return { pass: false, feedback: `facturado vale ${String(o.values.facturado)}, pero la factura dice 2387.50.` };
      if (!logged(o, "2387.5"))
        return { pass: false, feedback: "La variable está bien. Falta mostrarla: console.log(facturado)." };
      return { pass: true, feedback: "Anotado. La máquina ya lo recuerda." };
    },
    hints: [
      "Empieza escribiendo: let facturado =",
      "El valor es un número, sin comillas y con punto decimal: 2387.50",
      "let facturado = 2387.50;\nconsole.log(facturado);",
    ],
    debrief: [{ who: "ruth", text: "Bien. Ahora lo que pagaron los usuarios. Eso nunca falla." }],
    clue: { title: "Factura de agosto", text: "Facturado: $2387.50" },
  },
  {
    id: "m2",
    title: "El descuadre",
    concept: "Operaciones",
    phase: "dia",
    act: 1,
    giver: "ruth",
    clock: "09:15",
    briefing: [
      { who: "ruth", text: "Contabilidad va a llamar con lo que pagaron los usuarios. Contesta tú, que yo no me fío del teléfono." },
      { who: "ruth", text: "Te dejo facturado, pagado y la resta ya escrita en tu terminal. Da un número negativo, raro. Será la máquina." },
      { who: "ruth", text: "Arréglala tú. Debería dar cero. Siempre da cero." },
    ],
    lesson: {
      title: "Operaciones: la máquina calcula por ti",
      body: "Con variables se puede operar: + suma, - resta, * multiplica, / divide. El resultado puede guardarse en otra variable.",
      example: "let ingresos = 10;\nlet gastos = 4;\nlet queda = ingresos - gastos;\nconsole.log(queda); // 6",
    },
    kind: "fix",
    task: "El programa de Ruth da un número negativo. Arréglalo para que `diferencia` sea `facturado` menos `pagado`, y muéstrala con `console.log`.",
    starter: "// Programa de Ruth. Da negativo: algo está al revés.\nlet diferencia = pagado - facturado;\nconsole.log(diferencia);\n",
    borrowed: ["facturado = 2387.5", "pagado = 2386.75"],
    cases: [{ label: "cuentas de agosto", globals: () => ({ facturado: 2387.5, pagado: 2386.75 }) }],
    capture: ["diferencia"],
    check: ([o]) => {
      if (o.values.diferencia === undefined)
        return { pass: false, feedback: "Falta la variable diferencia." };
      if (near(o.values.diferencia, -0.75))
        return { pass: false, feedback: "Te dio -0.75: restaste al revés. Es facturado - pagado." };
      if (!near(o.values.diferencia, 0.75))
        return { pass: false, feedback: `diferencia vale ${String(o.values.diferencia)}. Usa las variables, no escribas números a mano.` };
      if (!o.logs.some((l) => l.includes("0.75")))
        return { pass: false, feedback: "El cálculo está bien. Falta mostrarlo con console.log(diferencia)." };
      return { pass: true, feedback: "0.75. No es cero." };
    },
    hints: [
      "La resta usa el signo -. El orden importa.",
      "let diferencia = facturado - pagado;",
      "let diferencia = facturado - pagado;\nconsole.log(diferencia);",
    ],
    debrief: [
      { who: "sam", text: "Setenta y cinco centavos. Nueve segundos de computadora que nadie pagó." },
      { who: "ruth", text: "Un redondeo. Olvídalo.", mood: "serio" },
      { who: "sam", text: "Los astrónomos no olvidamos nueve segundos. Así se encuentran planetas.", mood: "alegre" },
    ],
    clue: { title: "El descuadre", text: "$0.75 sin pagar. 9 segundos de CPU." },
  },
  {
    id: "m3",
    title: "Una cuenta sin dueño",
    concept: "Textos",
    phase: "dia",
    act: 1,
    giver: "ruth",
    clock: "09:15",
    briefing: [
      { who: "narrador", text: "Los nueve segundos se cobraron a una cuenta. Nadie sabe a cuál." },
      { who: "ruth", text: "Si vas a seguir con esto, averigua de quién es y escribe un informe. Kessler solo lee informes." },
    ],
    lesson: {
      title: "Textos y plantillas",
      body: "Los textos van entre comillas. Con comillas invertidas (`) puedes meter variables dentro usando ${...}: es una plantilla. Ojo: con comillas normales el ${...} no funciona. Otra forma de unir textos es con +: \"Hola, \" + nombre.",
      example: "let nombre = \"Ruth\";\nlet saludo = `Hola, ${nombre}`;\nconsole.log(saludo); // Hola, Ruth",
    },
    task: "La cuenta que encontraste ya está cargada en la variable `cuenta`. Crea la variable `informe` con el texto \"Cuenta sin dueño: \" seguido del valor de `cuenta` (usa una plantilla). Muéstrala.",
    starter: "// cuenta ya existe\n",
    borrowed: ["cuenta = \"hunter\""],
    cases: [
      { label: "cuenta real", globals: () => ({ cuenta: "hunter" }) },
      { label: "otra cuenta de prueba", globals: () => ({ cuenta: "quasar" }) },
    ],
    capture: ["informe"],
    check: (outs, cases) => {
      for (let i = 0; i < outs.length; i++) {
        const o = outs[i];
        const cuenta = cases[i].globals().cuenta as string;
        const esperado = `Cuenta sin dueño: ${cuenta}`;
        if (o.values.informe === undefined) return { pass: false, feedback: "Falta la variable informe." };
        if (o.values.informe !== esperado) {
          if (i > 0 && o.values.informe === "Cuenta sin dueño: hunter")
            return { pass: false, feedback: `Escribiste "hunter" a mano. Cuando la cuenta fue "${cuenta}", tu informe no cambió. Usa \${cuenta}.` };
          return { pass: false, feedback: `Tu informe dice "${String(o.values.informe)}". Debía decir "${esperado}". Fíjate en los espacios y los dos puntos.` };
        }
        if (!logged(o, esperado)) return { pass: false, feedback: "El informe está bien. Falta mostrarlo con console.log(informe)." };
      }
      return { pass: true, feedback: "Informe listo. Funciona con cualquier cuenta." };
    },
    hints: [
      "Las plantillas se escriben entre comillas invertidas: ` (no es la comilla normal '). En muchos teclados en español es una tecla \"muerta\": púlsala y después la barra espaciadora. También tienes el botón ` arriba del editor.",
      "Dentro de la plantilla, la variable va así: ${cuenta}",
      "let informe = `Cuenta sin dueño: ${cuenta}`;\nconsole.log(informe);",
    ],
    debrief: [
      { who: "kessler", text: "¿hunter? No tenemos a nadie llamado hunter. Ciérrala.", mood: "serio" },
      { who: "sam", text: "Si la cierro, se va. Si la vigilo, quizá vuelva." },
      { who: "kessler", text: "Tienes una semana.", mood: "serio" },
    ],
    clue: { title: "La cuenta", text: "\"hunter\" — nadie en el laboratorio la reconoce." },
  },
  {
    id: "m4",
    title: "Turno de madrugada",
    concept: "Decisiones",
    phase: "dia",
    act: 1,
    giver: "ruth",
    clock: "09:15",
    briefing: [
      { who: "ruth", text: "hunter siempre entra de madrugada. Escribí un aviso: antes de las 6, ALERTA; desde las 6, normal." },
      { who: "ruth", text: "Pero esta mañana sonó a las 6 en punto, con el lechero. Mira qué hace mal.", mood: "preocupado" },
    ],
    lesson: {
      title: "Decisiones: if y else",
      body: "`if` ejecuta el bloque entre llaves `{ }` solo si la condición es verdadera; `else`, el otro bloque, si es falsa. Para comparar: `<` menor, `>` mayor, `<=` menor o igual, `===` igual. Ojo: un solo `=` guarda un valor; para preguntar si dos cosas son iguales se usan tres: `===`.",
      example: "if (cafes < 2) {\n  console.log(\"falta cafe\");\n} else {\n  console.log(\"suficiente\");\n}",
    },
    kind: "predict",
    predict: {
      q: "Antes de ejecutar el programa de Ruth: con hora = 6, ¿qué imprime?",
      options: ["ALERTA", "normal", "nada"],
      answer: 0,
      right: "Exacto. 6 <= 6 es verdad, así que salta la alarma a las 6 en punto. Y a esa hora ya no es madrugada.",
      wrong: "Imprime ALERTA: 6 <= 6 es verdad. Por eso sonó con el lechero.",
      globals: { hora: 6 },
    },
    task: "Arregla el aviso de Ruth: si `hora` es menor que 6, \"ALERTA\"; si no, \"normal\". Lo probaremos con varias horas, también con las 6.",
    starter: "// Programa de Ruth. hora ya existe (de 0 a 23)\nif (hora <= 6) {\n  console.log(\"ALERTA\");\n} else {\n  console.log(\"normal\");\n}\n",
    borrowed: ["hora = 3, 14, 0, 6 ..."],
    cases: [3, 14, 0, 6, 23, 5].map((h) => ({ label: `hora = ${h}`, globals: () => ({ hora: h }) })),
    capture: [],
    check: (outs, cases) => {
      for (let i = 0; i < outs.length; i++) {
        const h = cases[i].globals().hora as number;
        const want = h < 6 ? "ALERTA" : "normal";
        const got = outs[i].logs.map((l) => l.trim());
        if (got.length === 0) return { pass: false, feedback: `Con hora = ${h} no se mostró nada.` };
        if (got.length > 1) return { pass: false, feedback: `Con hora = ${h} se mostraron ${got.length} mensajes. Debe salir solo uno.` };
        if (got[0] !== want)
          return {
            pass: false,
            feedback:
              h === 6
                ? `Con hora = 6 mostraste "${got[0]}". A las 6 en punto ya es normal: usa < y no <=.`
                : `Con hora = ${h} mostraste "${got[0]}"; debía ser "${want}".`,
          };
      }
      return { pass: true, feedback: "Seis horas probadas, seis respuestas correctas." };
    },
    hints: [
      "El problema está en el <=. ¿Qué pasa cuando hora vale exactamente 6?",
      "if (hora < 6) { ... } else { ... }",
      "if (hora < 6) {\n  console.log(\"ALERTA\");\n} else {\n  console.log(\"normal\");\n}",
    ],
    debrief: [
      { who: "ruth", text: "Vete a casa, Sam. Si suena, suena." },
      { who: "narrador", text: "Esa noche no dormiste. A las 2:47 volviste al laboratorio en bicicleta." },
    ],
    clue: { title: "Horario", text: "hunter solo entra antes de las 6 a. m." },
  },
  {
    id: "m5",
    title: "Noches en vela",
    concept: "Bucles",
    phase: "noche",
    act: 1,
    giver: "terminal",
    clock: "02:47",
    briefing: [
      { who: "narrador", text: "El laboratorio de noche. Solo el zumbido de las terminales." },
      { who: "sam", text: "La impresora guarda un registro de cada día del mes. huboConexion(dia) me dice si hunter entró ese día." },
      { who: "sam", text: "Treinta días. No voy a preguntar treinta veces a mano." },
    ],
    lesson: {
      title: "Bucles: repetir sin copiar",
      body: "`for` repite un bloque. Tiene tres partes separadas por punto y coma: dónde empieza (`let dia = 1`), hasta cuándo sigue (`dia <= 30`) y cómo avanza (`dia++`, que suma uno). La variable del bucle puedes llamarla como quieras: `i`, `dia`... En cada vuelta vale un número distinto. Algunas herramientas ya vienen hechas y responden sí o no: `huboConexion(5)` pregunta por el día 5 y devuelve `true` o `false`. Esa respuesta va directa en un if: `if (huboConexion(dia)) { ... }` solo se ejecuta los días que responde `true`.",
      example: "let total = 0;\nfor (let i = 1; i <= 3; i++) {\n  total++;\n}\nconsole.log(total); // 3",
    },
    task: "Recorre los días del 1 al 30. Cuenta en la variable `noches` en cuántos días `huboConexion(dia)` es `true`. Muestra `noches`.",
    starter: "let noches = 0;\n// recorre los días aquí\n\nconsole.log(noches);\n",
    borrowed: ["huboConexion(dia) → true o false", "dias = 30"],
    cases: [
      { label: "registro de agosto", globals: () => ({ dias: 30, huboConexion: (d: number) => NOCHES_A.includes(d) }) },
      { label: "registro de septiembre", globals: () => ({ dias: 30, huboConexion: (d: number) => NOCHES_B.includes(d) }) },
    ],
    capture: ["noches"],
    check: (outs) => {
      const expected = [NOCHES_A.length, NOCHES_B.length];
      for (let i = 0; i < outs.length; i++) {
        const o = outs[i];
        const n = o.values.noches;
        const asked = o.calls.huboConexion ?? 0;
        if (n === undefined) return { pass: false, feedback: "Falta la variable noches." };
        if (asked < 30) return { pass: false, feedback: asked ? `Solo preguntaste por ${asked} ${asked === 1 ? "día" : "días"}. Hay que revisar los 30.` : "No preguntaste por ningún día. Hay que revisar los 30." };
        if (asked > 30)
          return { pass: false, feedback: `Revisaste ${asked} días. Empieza en 1 y termina en 30 incluido (<= 30).` };
        if (n !== expected[i]) {
          if (n === expected[0] && i === 1)
            return { pass: false, feedback: "Escribiste el número a mano: con otro registro tu respuesta no cambió." };
          return { pass: false, feedback: `Contaste ${String(n)} noches y eran ${expected[i]}. Mira que empieces en el día 1, que llegues al 30 y que solo sumes cuando huboConexion(dia) sea true.` };
        }
        if (!logged(o, String(expected[i]))) return { pass: false, feedback: "La cuenta está bien. Falta console.log(noches)." };
      }
      return { pass: true, feedback: "Doce noches en agosto. Siempre de madrugada." };
    },
    hints: [
      "Usa un for que empiece en el día 1 y llegue hasta el 30 incluido. En cada vuelta, pregunta por ese día con huboConexion(dia).",
      "Dentro del bucle: if (huboConexion(dia)) { noches++; }",
      "let noches = 0;\nfor (let dia = 1; dia <= 30; dia++) {\n  if (huboConexion(dia)) {\n    noches++;\n  }\n}\nconsole.log(noches);",
    ],
    debrief: [
      { who: "sistema", text: "02:51 — CONEXION ENTRANTE — cuenta: hunter" },
      { who: "sam", text: "Está aquí. Ahora mismo.", mood: "sorpresa", giro: "El intruso está conectado" },
    ],
    clue: { title: "Doce noches", text: "12 conexiones en agosto, todas de madrugada." },
  },
];
