// Las tarjetas del caso del vuelo 214. Cada misión tiene dos juegos: las del caso y unas de ensayo con la misma
// forma y otros datos, para que no valga escribir el resultado a mano. Personas, empresas y vuelo ficticios.
import type { TestCase } from "../../game/types";

export type Row = (string | number)[];
const lit = (v: string | number) => (typeof v === "number" ? String(v) : `'${v.replace(/'/g, "''")}'`);
export const table = (name: string, cols: string, rows: Row[]) =>
  `CREATE TABLE ${name} (${cols}); INSERT INTO ${name} VALUES ${rows.map((r) => `(${r.map(lit).join(", ")})`).join(", ")};`;
export const cases = (caso: string, ensayo: string): TestCase[] => [
  { label: "las tarjetas del caso", globals: () => ({ __setup: caso }) },
  { label: "las tarjetas de ensayo", globals: () => ({ __setup: ensayo }) },
];

const PAX = "asiento TEXT, nombre TEXT, pago TEXT, trayecto TEXT, maletas INTEGER";
export const PASAJEROS: Row[] = [
  ["2A", "E. WHITLOCK", "CHEQUE", "IDA Y VUELTA", 2],
  ["4B", "M. RUIZ", "EFECTIVO", "IDA", 0],
  ["6D", "J. MORENO", "EFECTIVO", "IDA Y VUELTA", 1],
  ["7A", "S. PARK", "CREDITO", "IDA Y VUELTA", 1],
  ["9C", "D. LARSEN", "CHEQUE", "IDA", 3],
  ["11F", "A. COLE", "EFECTIVO", "IDA", 2],
  ["12B", "R. OCHOA", "CREDITO", "IDA Y VUELTA", 0],
  ["15E", "T. BYRNE", "CHEQUE", "IDA Y VUELTA", 1],
  ["18C", "L. ASHTON", "EFECTIVO", "IDA", 0],
  ["20A", "V. QUINN", "CREDITO", "IDA", 1],
];
const PASAJEROS_E: Row[] = [
  ["1C", "B. NASH", "EFECTIVO", "IDA", 1],
  ["3F", "C. ORTEGA", "CREDITO", "IDA", 0],
  ["5A", "H. FLYNN", "EFECTIVO", "IDA Y VUELTA", 0],
  ["8D", "P. SOLER", "CHEQUE", "IDA", 2],
  ["14B", "N. WEBB", "EFECTIVO", "IDA", 0],
  ["18C", "G. ABBOTT", "CHEQUE", "IDA Y VUELTA", 1],
  ["19E", "I. ROSSI", "EFECTIVO", "IDA", 0],
];
export const pasajeros = cases(table("pasajeros", PAX, PASAJEROS), table("pasajeros", PAX, PASAJEROS_E));

const CALLS = "hora TEXT, quien TEXT, dice TEXT";
export const LLAMADAS: Row[] = [
  ["19:36", "BRANDT", "DINERO A BORDO"],
  ["18:20", "N. SALAS", "HAY UNA NOTA"],
  ["20:05", "BRANDT", "QUE VUELVA A CABINA"],
  ["19:52", "DUNN", "FLAPS A QUINCE"],
  ["20:11", "N. SALAS", "SE QUITA LA CORBATA"],
  ["18:24", "BRANDT", "AVISEN A LA TORRE"],
  ["19:41", "N. SALAS", "QUIERE LA ESCALERA"],
];
const LLAMADAS_E: Row[] = [
  ["07:10", "ORTEGA", "TODO EN ORDEN"],
  ["09:42", "K. MILLS", "FALTA CAFE"],
  ["08:05", "ORTEGA", "TURBULENCIAS"],
  ["09:15", "K. MILLS", "NADIE HA PEDIDO TE"],
];
export const llamadas = cases(table("llamadas", CALLS, LLAMADAS), table("llamadas", CALLS, LLAMADAS_E));

const BILLS = "serie TEXT, valor INTEGER, ciudad TEXT";
/** serie, valor, ciudad y parada (ciudad y día en que apareció). */
export const BILLETES_4: Row[] = [
  ["L-0402", 20, "RENO", "RENO-12"],
  ["L-0405", 20, "BOISE", "BOISE-03"],
  ["L-0406", 100, "PORTLAND", "PORTLAND-06"],
  ["L-0409", 20, "FRESNO", "FRESNO-14"],
  ["L-0411", 20, "BOISE", "BOISE-03"],
  ["L-0412", 50, "SACRAMENTO", "SACRAMENTO-08"],
  ["L-0413", 20, "PORTLAND", "PORTLAND-06"],
  ["L-0414", 20, "RENO", "RENO-12"],
  ["L-0415", 100, "DENVER", "DENVER-09"],
  ["L-0417", 20, "SACRAMENTO", "SACRAMENTO-08"],
  ["L-0418", 100, "RENO", "RENO-27"],
  ["L-0420", 20, "BOISE", "BOISE-19"],
  ["L-0421", 20, "PORTLAND", "PORTLAND-21"],
  ["L-0423", 50, "SACRAMENTO", "SACRAMENTO-30"],
  ["L-0426", 20, "RENO", "RENO-27"],
];
const BILLETES_E4: Row[] = [
  ["K-0101", 50, "TUCSON", "TUCSON-02"],
  ["K-0102", 20, "EUREKA", "EUREKA-11"],
  ["K-0104", 20, "TUCSON", "TUCSON-02"],
  ["K-0105", 100, "TUCSON", "TUCSON-18"],
  ["K-0107", 20, "SALEM", "SALEM-05"],
  ["L-0418", 50, "EUREKA", "EUREKA-25"],
  ["K-0110", 20, "EUREKA", "EUREKA-11"],
  ["K-0112", 100, "SALEM", "SALEM-05"],
];
const three = (r: Row[]) => r.map((x) => x.slice(0, 3));
export const BILLETES: Row[] = three(BILLETES_4);
export const billetes = cases(table("billetes", BILLS, BILLETES), table("billetes", BILLS, three(BILLETES_E4)));

const STAFF = "ficha INTEGER, nombre TEXT, puesto TEXT", SHIFT = "ficha INTEGER, lugar TEXT";
export const EMPLEADOS: Row[] = [
  [8, "BRANDT", "CAPITAN"],
  [11, "DUNN", "COPILOTO"],
  [22, "GRADY", "JEFE DE DATOS"],
  [3, "HALSTON", "DIRECTOR"],
  [19, "LOMAX", "CONTROLADOR"],
  [27, "RUIZ", "MECANICO"],
  [15, "SALAS", "AZAFATA"],
  [30, "VEGA", "MOSTRADOR"],
];
export const TURNOS: Row[] = [[15, "PASILLO"], [8, "CABINA"], [19, "TORRE"], [30, "MOSTRADOR"], [11, "CABINA"]];
const EMPLEADOS_E: Row[] = [[1, "ABARCA", "CAPITAN"], [2, "BEAL", "AZAFATA"], [5, "CROWE", "MECANICO"], [6, "DIAZ", "MOSTRADOR"], [9, "ELLIS", "COPILOTO"]];
const TURNOS_E: Row[] = [[9, "CABINA"], [1, "CABINA"], [6, "PUERTA 3"]];
const noche = (e: Row[], t: Row[]) => `${table("empleados", STAFF, e)} ${table("turnos", SHIFT, t)}`;
export const turnos = cases(noche(EMPLEADOS, TURNOS), noche(EMPLEADOS_E, TURNOS_E));

const BILLS4 = `${BILLS}, parada TEXT`;
/** La tarjeta L-0418 volvió al archivo con otra parada perforada encima. */
const taped = (r: Row[], stop: string) => r.map((x) => (x[0] === "L-0418" ? [x[0], x[1], x[2], stop] : x));
export const TOCADAS: Row[] = taped(BILLETES_4, "DENVER-27");
export const tocadas = cases(table("billetes", BILLS4, TOCADAS), table("billetes", BILLS4, taped(BILLETES_E4, "SALEM-25")));

const TRIPS = "empleado TEXT, parada TEXT";
export const VIAJES: Row[] = [
  ["GRADY", "FRESNO-14"], ["HALSTON", "RENO-12"], ["VEGA", "BOISE-19"], ["HALSTON", "BOISE-03"], ["HALSTON", "PORTLAND-06"],
  ["LOMAX", "SACRAMENTO-30"], ["HALSTON", "SACRAMENTO-08"], ["GRADY", "RENO-12"], ["HALSTON", "RENO-27"], ["HALSTON", "BOISE-19"],
  ["VEGA", "DENVER-09"], ["HALSTON", "PORTLAND-21"], ["SALAS", "PORTLAND-15"], ["HALSTON", "SACRAMENTO-30"], ["HALSTON", "DENVER-22"],
];
const VIAJES_E: Row[] = [["BEAL", "TUCSON-02"], ["DIAZ", "EUREKA-11"], ["BEAL", "TUCSON-18"], ["CROWE", "SALEM-05"], ["BEAL", "SALEM-05"], ["ABARCA", "EUREKA-25"], ["DIAZ", "TUCSON-09"]];
const all = (b: Row[], v: Row[]) => `${table("billetes", BILLS4, b)} ${table("viajes", TRIPS, v)}`;
export const viajes = cases(all(BILLETES_4, VIAJES), all(BILLETES_E4, VIAJES_E));

/** Todo el caso junto, para la consola libre del final. */
export const TODO = [table("pasajeros", PAX, PASAJEROS), table("llamadas", CALLS, LLAMADAS), table("billetes", BILLS4, BILLETES_4), noche(EMPLEADOS, TURNOS), table("viajes", TRIPS, VIAJES)].join(" ");
