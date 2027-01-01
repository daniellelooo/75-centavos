// Corre dentro del marco aislado donde vive la página: ejecuta el código del jugador, avisa de lo que pasa
// (texto impreso, errores, clics, envíos), dibuja la lupa y hace los efectos de la historia.
(() => {
  const T = "__FICHA__", S = (t, d) => parent.postMessage(Object.assign({ nebula: T, t }, d), "*"), $ = (s) => document.querySelector(s);
  const f = (v) => { if (typeof v === "string") return v; if (v instanceof Element) return `<${v.tagName.toLowerCase()}>`; if (v && typeof v === "object") { try { return JSON.stringify(v); } catch { return String(v); } } return String(v); };
  const linea = (e) => { const m = /<anonymous>:(\d+):\d+/.exec((e && e.stack) || ""); return m ? Math.max(1, Number(m[1]) - 3) : 0; };
  console.log = (...a) => S("log", { m: a.map(f).join(" ") }); window.alert = (m) => S("alerta", { m: f(m) });
  addEventListener("error", (e) => { S("error", { m: e.error ? e.error.message : e.message, linea: linea(e.error) }); e.preventDefault(); });

  // ---- capa aparte para la lupa y los efectos: no cuenta como parte de la página
  const caja = document.createElement("x-lupa"), R = caja.attachShadow({ mode: "closed" });
  R.innerHTML = `<style>:host{position:fixed;inset:0;pointer-events:none;z-index:2147483647}
    .m{position:fixed;border:3px solid #ff3d7f;background:rgba(255,61,127,.12);border-radius:4px;display:none}
    .e{position:fixed;display:none;max-width:420px;background:#2a1550;color:#fff;font:bold 16px/1.35 "Anonymous Pro","Courier New",monospace;padding:6px 10px;border-radius:8px;word-break:break-word}
    .e i{font-style:normal;color:#ffc23c}.e b{color:#7ff0d4}.e u{text-decoration:none;color:#ff9fb4}
    .o{position:fixed;width:44px;height:34px;background:#fff;border:3px solid #000;border-radius:50%;box-sizing:border-box;overflow:hidden;transform:scaleY(.05);transition:transform .22s cubic-bezier(.3,1.7,.5,1)}
    .o.si{transform:none}.o.cierra{transform:scaleY(.06);transition-duration:.07s}
    .o i{position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px;border-radius:50%;background:radial-gradient(circle,#000 0 42%,#3b78d8 44%)}
    .d{position:fixed;width:34px;height:40px;transition:left .55s cubic-bezier(.4,0,.2,1),top .55s cubic-bezier(.4,0,.2,1);filter:drop-shadow(2px 3px 0 rgba(0,0,0,.35))}
    .d.t{transform:scale(.84)}</style><div class="m"></div><div class="e"></div>`;
  const marca = R.querySelector(".m"), ficha = R.querySelector(".e"); let lupa = false, fijo = null;
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const nombra = (n) => `&lt;<b>${n.tagName.toLowerCase()}</b>${[...n.attributes].filter((a) => a.name !== "style" && a.name !== "value").map((a) => ` <i>${esc(a.name)}</i>=<u>"${esc(a.value.length > 46 ? `${a.value.slice(0, 44)}…` : a.value)}"</u>`).join("")}&gt;`;
  const pon = (n) => {
    if (!n || n === document.documentElement || n === document.body) { marca.style.display = ficha.style.display = "none"; return; }
    const r = n.getBoundingClientRect(), p = Math.max(0, (10 - Math.min(r.width, r.height)) / 2); Object.assign(marca.style, { display: "block", left: `${r.left - 3 - p}px`, top: `${r.top - 3 - p}px`, width: `${r.width + p * 2}px`, height: `${r.height + p * 2}px` });
    ficha.innerHTML = nombra(n); ficha.style.display = "block"; const h = ficha.offsetHeight, w = ficha.offsetWidth, y = r.top > h + 14 ? r.top - h - 10 : Math.min(innerHeight - h - 4, r.bottom + 10); ficha.style.left = `${Math.max(4, Math.min(innerWidth - w - 4, r.left))}px`; ficha.style.top = `${y}px`;
  };
  // lo más cercano al ratón cuando hay cosas de un solo punto
  const busca = (x, y) => { let n = document.elementFromPoint(x, y), mejor = 9; for (const i of document.querySelectorAll("img")) { const r = i.getBoundingClientRect(); if (r.width > 6) continue; const d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y); if (d < mejor) { mejor = d; n = i; } } return n; };
  addEventListener("mousemove", (e) => { S("raton", { x: e.clientX, y: e.clientY }); if (lupa) { const n = busca(e.clientX, e.clientY); if (n !== fijo) { fijo = n; pon(n); if (n && n !== document.body && n !== document.documentElement) S("mira", { sel: n.id ? `#${n.id}` : n.className ? `.${String(n.className).split(" ")[0]}` : n.tagName.toLowerCase(), html: n.outerHTML.slice(0, 200) }); } } });
  addEventListener("scroll", () => lupa && pon(fijo), true);
  for (const t of ["click", "mousedown", "mouseup"]) addEventListener(t, (e) => { if (lupa) { e.preventDefault(); e.stopImmediatePropagation(); if (t === "click") S("lupaclic", {}); } }, true);
  addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[href]"); S("clic", { id: e.target.id || "", clase: String(e.target.className || ""), en: e.target.closest && e.target.closest("[id]") ? e.target.closest("[id]").id : "" }); if (a) { e.preventDefault(); S("ir", { a: a.getAttribute("href") }); } });
  addEventListener("input", (e) => S("escribe", { id: e.target.id || "", v: String(e.target.value || "") }));
  addEventListener("keydown", (e) => S("tecla", { k: e.key, ctrl: e.ctrlKey || e.metaKey }));
  addEventListener("submit", (e) => { const fr = e.target; S("envio", { frenado: e.defaultPrevented, accion: fr.getAttribute("action") || "", datos: [...fr.elements].filter((x) => x.id).map((x) => `${x.id}=${x.value}`).join("&") }); e.preventDefault(); });

  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const ojos = [];
  const mirar = (x, y) => { for (const o of ojos) { const r = o.n.getBoundingClientRect(), cx = r.left + 22, cy = r.top + 17, d = Math.hypot(x - cx, y - cy) || 1, k = Math.min(1, d / 90); o.p.style.transform = `translate(${((x - cx) / d) * 10 * k}px,${((y - cy) / d) * 6 * k}px)`; } };
  const MANDOS = {
    lupa(d) { lupa = !!d.si; fijo = null; if (!lupa) pon(null); document.documentElement.style.cursor = lupa ? "crosshair" : ""; },
    corre(d) {
      let error = null;
      try { new Function(`"use strict";\n${d.codigo}\n`)(); } catch (e) { error = { m: e.message, linea: linea(e) }; }
      S("corrio", { error });
    },
    /** Alguien reescribe un texto, letra a letra. En un campo, avisa como si tecleara una persona. */
    async teclea(d) {
      const n = $(d.sel); if (!n) return S("hecho", { k: d.k }); const campo = "value" in n && n.tagName !== "BUTTON" && n.tagName !== "LI", lee = () => (campo ? n.value : n.textContent), esc2 = (v) => { if (campo) { n.value = v; n.dispatchEvent(new Event("input", { bubbles: true })); } else n.textContent = v; S("tac", {}); };
      if (d.borra) for (let v = lee(); v.length; ) { v = v.slice(0, -1); esc2(v); await espera((d.ms || 70) * 0.55); } if (d.borra) await espera(260);
      for (let i = 1, b = lee(); i <= d.texto.length; i++) { esc2(b + d.texto.slice(0, i)); await espera((d.ms || 70) * (0.6 + Math.random() * 0.8)); }
      S("hecho", { k: d.k });
    },
    pon(d) { const n = $(d.sel); if (n) { if (d.texto !== undefined) n.textContent = d.texto; if (d.html !== undefined) n.insertAdjacentHTML("beforeend", d.html); if (d.clase) n.classList.toggle(d.clase, d.si !== false); } },
    salta(d) { document.querySelectorAll(d.sel).forEach((n, i) => n.animate([{ transform: "none" }, { transform: "scale(1.06,.9)", offset: 0.25 }, { transform: "scale(.96,1.08) translateY(-10px)", offset: 0.55 }, { transform: "none" }], { duration: 460, delay: i * 60, easing: "ease-out" })); },
    /** Las imágenes invisibles que se abrieron se vuelven ojos que miran. */
    async ojos() { for (const im of document.querySelectorAll(".ojo.abierto")) { const r = im.getBoundingClientRect(), n = document.createElement("div"), p = document.createElement("i"); n.className = "o"; n.append(p); n.style.left = `${r.left}px`; n.style.top = `${r.top}px`; R.append(n); im.style.opacity = "0"; ojos.push({ n, p }); await espera(55); n.classList.add("si"); S("ojo", {}); } },
    mira(d) { mirar(d.x, d.y); },
    async guina() { for (const o of ojos) { o.n.classList.add("cierra"); } await espera(130); for (const o of ojos) o.n.classList.remove("cierra"); },
    /** Un puntero que no es el tuyo. */
    async fantasma(d) {
      const c = document.createElement("div"); c.className = "d"; c.innerHTML = '<svg viewBox="0 0 17 20" width="34" height="40"><path d="M1 1v14l3.6-3.2 2.6 6 2.8-1.2-2.6-5.8H13z" fill="#111" stroke="#fff" stroke-width="1.4"/></svg>'; c.style.left = `${innerWidth + 10}px`; c.style.top = `${innerHeight * 0.8}px`; R.append(c); await espera(80);
      const n = $(d.sel), r = n.getBoundingClientRect(); c.style.left = `${r.left + r.width * 0.55}px`; c.style.top = `${r.top + r.height * 0.55}px`; await espera(900);
      for (let i = 0; i < (d.veces || 1); i++) { c.classList.add("t"); n.click(); S("tic", {}); await espera(130); c.classList.remove("t"); await espera(430 + Math.random() * 350); }
      c.style.left = `${innerWidth + 20}px`; await espera(600); c.remove(); S("hecho", { k: d.k });
    },
    tecla(d) { document.dispatchEvent(new KeyboardEvent("keydown", { key: d.key, bubbles: true })); },
    lee(d) { S("leido", { k: d.k, v: d.sel ? ($(d.sel) ? $(d.sel).textContent : null) : document.documentElement.outerHTML }); },
    baja() { scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }); },
  };
  addEventListener("message", (e) => { const d = e.data; if (e.source === parent && d && d.nebula === T && MANDOS[d.t]) MANDOS[d.t](d); });
  addEventListener("DOMContentLoaded", () => { document.documentElement.append(caja); S("listo", { titulo: document.title }); });
})();
