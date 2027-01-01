import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import { NIVELES, RETOS } from "./src/retos/data";

// /retos/ llega con la lista ya escrita en el HTML (para buscadores y para quien no tiene
// JavaScript); al cargar, la página la vuelve a pintar con el progreso del jugador.
function retosPrerender(): Plugin {
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const html = `
      <section class="z-alto"><div><h1>Retos de programación</h1>
        <p>Ejercicios cortos de JavaScript, del primer <code>if</code> a los clásicos de las pruebas técnicas. Escribes una función y unas pruebas te dicen al momento si funciona y, si no, en qué caso falla.</p></div></section>
      ${NIVELES.map((nv) => `<section class="z-nivel n${nv.n}"><div class="z-quien"><h2><small>Nivel ${nv.n}</small>${esc(nv.titulo)}</h2><p>${esc(nv.temas)}</p></div>
          <ol class="z-cuerda">${RETOS.filter((r) => r.nivel === nv.n).map((r, i) => `<li><a href="#/${r.id}"><b>${i + 1}</b><span>${esc(r.titulo)}</span>${r.clasico ? "<i>Clásico de entrevista</i>" : ""}</a></li>`).join("")}</ol></section>`).join("")}`;
  // en la portada: un nivel por mentor
  const quien = { margarita: "Margarita, que enseñó a programar a Ruth en 1971.", gus: "Gus, un radioaficionado que habla con medio mundo desde su garaje.", rochy: "Rochy, un genio al que le da pereza enseñarte, pero te enseña." };
  const portada = `<ol class="niveles">${NIVELES.map((nv) => `<li><b>${esc(nv.titulo)}</b> Con ${esc(quien[nv.personaje])}</li>`).join("")}</ol>`;
  return {
    name: "retos-prerender",
    transformIndexHtml(page, ctx) {
      if (page.includes("<!--RETOS-->")) return page.replace("<!--RETOS-->", portada);
      if (!ctx.filename.replace(/\\/g, "/").endsWith("retos/index.html")) return page;
      return page.replace('<p class="muted">Cargando...</p>', html);
    },
  };
}

// Páginas: la landing de Eternal Games en la raíz, el juego en /75-centavos/,
// el perfil en /perfil/, los retos en /retos/ y una página por cada historia nueva.
export default defineConfig({
  plugins: [retosPrerender()],
  // la clave pública de Clerk llega de la integración de Vercel con prefijo NEXT_PUBLIC_;
  // solo esa se expone al navegador (nunca CLERK_SECRET_KEY ni DATABASE_URL)
  envPrefix: ["VITE_", "NEXT_PUBLIC_CLERK_"],
  // el Worker que corrige es un módulo: así el motor SQL, el DOM ligero y cada
  // historia se cargan solo cuando una misión los necesita
  worker: { format: "es" },
  build: {
    rollupOptions: {
      input: {
        maqueta: resolve(__dirname, "maqueta/index.html"),
        landing: resolve(__dirname, "index.html"),
        juego: resolve(__dirname, "75-centavos/index.html"),
        perfil: resolve(__dirname, "perfil/index.html"),
        retos: resolve(__dirname, "retos/index.html"),
        caso: resolve(__dirname, "caso/index.html"),
        nada: resolve(__dirname, "404.html"),
        privacidad: resolve(__dirname, "privacidad/index.html"),
        cifras: resolve(__dirname, "cifras/index.html"),
        "diez-dias": resolve(__dirname, "diez-dias/index.html"),
        "la-consulta": resolve(__dirname, "la-consulta/index.html"),
        "codigo-cuervo": resolve(__dirname, "codigo-cuervo/index.html"),
        medianoche: resolve(__dirname, "medianoche/index.html"),
      },
    },
  },
});
