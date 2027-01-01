// Los GIF de 1995: dibujos de pocos píxeles escritos a mano. Salen como SVG de cuadraditos, sin archivos.
const PAL: Record<string, string> = { k: "#000000", w: "#ffffff", r: "#e00000", y: "#ffd800", b: "#0000c8", g: "#00a000", c: "#00b8b8", m: "#b000b0", o: "#ff8000", n: "#804000", s: "#808080", l: "#c0c0c0", p: "#ffb090", v: "#6a3fb0", t: "#17a99e", a: "#6ab0ff" };
/** Convierte filas de letras en una imagen. */
export function gif(filas: string, e = 2): string {
  const F = filas.trim().split("|"), w = Math.max(...F.map((f) => f.length)), h = F.length; let r = "";
  F.forEach((f, y) => { for (let x = 0; x < f.length; ) { const ch = f[x]; let n = 1; while (f[x + n] === ch) n++; if (PAL[ch]) r += `<path fill="${PAL[ch]}" d="M${x} ${y}h${n}v1h-${n}z"/>`; x += n; } });
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * e}" height="${h * e}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${r}</svg>`)}`;
}
const LOGO = (ocre: boolean) => { // planeta con anillo y NEBULA en letras de bloque
  const A = ocre ? "s" : "o", B = ocre ? "k" : "b", C = ocre ? "l" : "y";
  const L: Record<string, string[]> = { N: ["x...x", "xx..x", "x.x.x", "x..xx", "x...x"], E: ["xxxx.", "x....", "xxx..", "x....", "xxxx."], B: ["xxxx.", "x...x", "xxxx.", "x...x", "xxxx."], U: ["x...x", "x...x", "x...x", "x...x", ".xxx."], L: ["x....", "x....", "x....", "x....", "xxxx."], A: [".xxx.", "x...x", "xxxxx", "x...x", "x...x"], I: ["xxx..", ".x...", ".x...", ".x...", "xxx.."] };
  const W = 64, f = Array.from({ length: 24 }, () => Array(W).fill("."));
  for (let y = 0; y < 17; y++) for (let x = 0; x < 17; x++) if ((x - 8) ** 2 + (y - 8) ** 2 < 62) f[y + 3][x + 4] = x + y < 11 ? C : A;
  for (let x = -12; x <= 12; x++) { const y = Math.round(11 - x * 0.34), q = y + 1; if (f[y]?.[x + 12] !== undefined && Math.abs(x) > 2) { f[y][x + 12] = B; f[q][x + 12] = C; } else { f[y][x + 12] = B; } }
  const t = ocre ? "NEBUIA" : "NEBULA"; [...t].forEach((ch, i) => L[ch].forEach((r, y) => [...r].forEach((p, x) => { if (p === "x") for (let k = 0; k < 2; k++) f[8 + y * 2 + k][27 + i * 6 + x] = k ? B : B; })));
  return f.map((r) => r.join("")).join("|");
};
export const GIFS: Record<string, string> = {
  logo: gif(LOGO(false), 4), logoViejo: gif(LOGO(true), 4),
  obras: gif("..........yy..........|.........yyyy.........|........yykkyy........|.......yykkkkyy.......|......yyykkkkyyy......|.....yyyyykkyyyyy.....|....yyyyykkkkyyyyy....|...yyyyykkkkkkyyyyy...|..yyyyykyykkyykyyyyy..|.yyyyyyyykyykyyyyyyyy.|yyyyyyykkyyyykkyyyyyyy|.yyyyykkkyyyykkkyyyyy.|..kkkkkkkkkkkkkkkkkk..", 3),
  nuevo: gif("r.rrr.rrr.rrr.rrr.r|rryyyyyyyyyyyyyyyrr|ryyrryryrrryryryryyr|ryyrryryryyyryryryyr|ryyryrryrryyryryryyr|ryyryyryryyyryryryyr|ryyryyryrrryyryryyyr|rryyyyyyyyyyyyyyyrr|r.rrr.rrr.rrr.rrr.r", 3),
  correo: gif("wwwwwwwwwwwwwwww|wkkkkkkkkkkkkkkw|wkwkwwwwwwwwkwkw|wkwwkwwwwwwkwwkw|wkwwwkwwwwkwwwkw|wkwwwwkkkkwwwwkw|wkwwwwwwwwwwwwkw|wkkkkkkkkkkkkkkw|wwwwwwwwwwwwwwww", 3),
  cafe: gif("...w..w.....|....w..w....|...w..w.....|............|.rrrrrrrr...|.rnnnnnnrrr.|.rrrrrrrr.r.|.rrrrrrrr.r.|.rrrrrrrrr..|..rrrrrr....|.ssssssss...", 4),
  ojo: gif("...kkkkkk...|..kwwwwwwk..|.kwwwaawwwk.|kwwwaakkawwk|kwwwaakkawwk|.kwwwaawwwk.|..kwwwwwwk..|...kkkkkk...", 3),
  fuego: gif("....r....|...rr....|...rrr...|..rrorr..|.rrooorr.|.rooyoor.|rrooyyorr|rooyyyyor|rooywwyor|.royyyor.|..ooooo..", 3),
  flecha: gif("....b....|....bb...|bbbbbbb..|bbbbbbbb.|bbbbbbbbb|bbbbbbbb.|bbbbbbb..|....bb...|....b....", 2),
  mundo: gif("....kkkk....|..kkbbgbkk..|.kbggbbggbk.|.kbgggbbbbk.|kbbgggbbgbbk|kbbbgbbbggbk|kbbbggbbggbk|kbbbbgbbgbbk|.kbbbgbbbbk.|.kbbbbbbggk.|..kkbbbbkk..|....kkkk....", 3),
  candado: gif("...yyyy...|..y....y..|..y....y..|.yyyyyyyy.|.yyykkyyy.|.yyykkyyy.|.yyyykyyy.|.yyyyyyyy.", 3),
  disco: gif("kkkkkkkkkkkk|kbkwwwwwkbbk|kbkwwkwwkbbk|kbkwwkwwkbbk|kbkwwwwwkbbk|kbbkkkkkbbbk|kbbbbbbbbbbk|kbbwwwwwwbbk|kbbwsssswbbk|kbbwwwwwwbbk|kbbwsssswbbk|kkkkkkkkkkkk", 3),
  premio: gif("..yyyyyyyy..|.yoyyyyyyoy.|y.yyyyyyyy.y|y.yyyryyyy.y|.yyyrryyyyy.|...yyryyyy..|....yyyy....|.....yy.....|.....yy.....|...oooooo...|..oooooooo..", 3),
  azulejo: gif("llllllll|lwllllll|llllllll|lllllsll|llllllll|llwlllll|llllllll|lllllllw", 4),
  nubes: gif("aaaaaaaaaaaaaaaa|aaaaawwaaaaaaaaa|aaaawwwwaaaaaaaa|aawwwwwwwwaaaaaa|aaaaaaaaaaaaaaaa|aaaaaaaaaaaaaaaa|aaaaaaaaaaaawaaa|aaaaaaaaaaawwwaa|aaaaaaaaawwwwwww|aaaaaaaaaaaaaaaa", 5),
};
