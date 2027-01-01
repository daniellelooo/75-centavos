// Revisa lo básico de buscadores en una carpeta ya compilada. node tools/landing/seo.mjs <carpeta>
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"; import { join } from "node:path";
const d = process.argv[2], pag = (f, a = []) => { for (const n of readdirSync(f)) { const p = join(f, n); if (statSync(p).isDirectory()) pag(p, a); else if (n.endsWith(".html")) a.push(p); } return a; }, uno = (h, r) => h.match(r)?.[1];
const mapa = existsSync(join(d, "sitemap.xml")) ? readFileSync(join(d, "sitemap.xml"), "utf8") : "", vistos = new Map(); let mal = 0; const di = (p, t) => { mal++; console.log(`  ${p}: ${t}`); };
for (const f of pag(d)) {
  const h = readFileSync(f, "utf8"), p = "/" + f.slice(d.length + 1).replace("index.html", ""), t = uno(h, /<title>([^<]*)/), ds = uno(h, /name="description" content="([^"]*)"/), og = uno(h, /property="og:image" content="https?:\/\/[^/]+([^"]*)"/), can = uno(h, /rel="canonical" href="https?:\/\/[^/]+([^"]*)"/), noindex = /name="robots" content="[^"]*noindex/.test(h);
  console.log(`${p} [${t?.length ?? 0}/${ds?.length ?? 0}] ${t}${noindex ? " (noindex)" : ""}`);
  if (!t || t.length > 65) di(p, `título de ${t?.length}`); if (!ds || ds.length > 200 || ds.length < 60) di(p, `descripción de ${ds?.length}`); if (!og || !existsSync(join(d, og))) di(p, `imagen social ${og}`); if (can !== p) di(p, `canónica ${can}`);
  const h1 = (h.match(/<h1[\s>]/g) ?? []).length; if (h1 !== 1) di(p, `${h1} h1`); if (!/<html lang="es"/.test(h)) di(p, "sin idioma"); if (!/rel="icon"/.test(h)) di(p, "sin icono"); if (!/rel="manifest"/.test(h)) di(p, "sin manifest"); if (!/rel="apple-touch-icon"/.test(h)) di(p, "sin icono de iPhone");
  if (!noindex && !mapa.includes(`app${p}</loc>`)) di(p, "no está en el sitemap"); if (/pixel ?art|píxel/i.test(h.replace(/<script type="module[\s\S]*?<\/script>/g, ""))) di(p, "aún dice pixel art"); for (const m of h.matchAll(/<img (?![^>]*alt=)[^>]*>/g)) di(p, `imagen sin alt ${m[0].slice(0, 60)}`); for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(m[1]); } catch { di(p, "JSON-LD roto"); }
  for (const [k, v] of [["título", t], ["descripción", ds]]) { const c = `${k}:${v}`; if (vistos.has(c)) di(p, `${k} repetido con ${vistos.get(c)}`); vistos.set(c, p); }
  for (const m of h.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) { const q = join(d, m[1]); if (!m[1].startsWith("/api") && !existsSync(q.endsWith("/") ? q + "index.html" : q)) di(p, `enlace roto ${m[1]}`); }
}
for (const x of ["robots.txt", "site.webmanifest", "favicon.png", "apple-touch-icon.png", "404.html"]) if (!existsSync(join(d, x))) di("sitio", `falta ${x}`); console.log(mal ? `${mal} cosas por arreglar` : "todo en orden");
