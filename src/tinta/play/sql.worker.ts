// Hilo aparte con SQLite para lo que se enseña: las tarjetas de la mesa y la consola libre del final.
// Corregir las misiones lo hace el ejecutor común del juego (src/game/runner.ts).
import initSqlJs, { type SqlJsStatic } from "sql.js";
import wasm from "sql.js/dist/sql-wasm.wasm?url";

export interface Table { columns: string[]; rows: unknown[][]; error?: string }
let engine: Promise<SqlJsStatic> | null = null;

self.onmessage = async (e: MessageEvent<{ id: number; setup: string; sql: string[] }>) => {
  engine ??= initSqlJs({ locateFile: () => wasm });
  const SQL = await engine, db = new SQL.Database(), out: Table[] = [];
  try {
    db.run(e.data.setup);
    for (const q of e.data.sql) {
      let last: Table = { columns: [], rows: [] };
      try {
        for (const st of db.iterateStatements(q)) {
          const columns = st.getColumnNames(), rows: unknown[][] = [];
          while (st.step() && rows.length < 400) rows.push(st.get());
          if (columns.length) last = { columns, rows };
          st.free();
        }
      } catch (x) { last = { columns: [], rows: [], error: x instanceof Error ? x.message : String(x) }; }
      out.push(last);
    }
  } finally { db.close(); }
  (self as unknown as Worker).postMessage({ id: e.data.id, out });
};
