// Iconos del escritorio, de 16 x 16 puntos.
import { gif } from "../web/gifs";
const I = (s: string) => gif(s, 2);
export const ICONOS = {
  mundo: I(".....kkkkkk.....|...kkaaggaakk...|..kaaaggggaaak..|.kaaggggggaaaak.|.kaaggggaaaaggk.|kaaaaggaaaagggak|kaaaaagaaaagggak|kaaaaaaaaaagggak|kaaggaaaaaaaggak|kagggggaaaaaagak|kagggggaaaaaaaak|.kagggaaaagaaak.|.kaaggaaagggaak.|..kaagaaaggaak..|...kkaaaaaakk...|.....kkkkkk....."),
  guion: I("..kkkkkkkkkk....|..kwwwwwwwwkk...|..kwwwwwwwwkwk..|..kwvvvwwwwkkkk.|..kwwwwwwwwwwwk.|..kwwttttwwwwwk.|..kwwwwwwwwwwwk.|..kwwtttttwwwwk.|..kwwwwwwwwwwwk.|..kwwwoooowwwwk.|..kwwwwwwwwwwwk.|..kwwttwwwwwwwk.|..kwwwwwwwwwwwk.|..kwvvwwwwwwwwk.|..kwwwwwwwwwwwk.|..kkkkkkkkkkkkk."),
  correo: I("................|................|kkkkkkkkkkkkkkkk|kwwwwwwwwwwwwwwk|kwkwwwwwwwwwwkwk|kwwkwwwwwwwwkwwk|kwwwkwwwwwwkwwwk|kwwwwkwwwwkwwwwk|kwwwwwkrrkwwwwwk|kwwwwkrrrrkwwwwk|kwwwkwwrrwwkwwwk|kwwkwwwwwwwwkwwk|kwkwwwwwwwwwwkwk|kkkkkkkkkkkkkkkk|................|................"),
  basura: I("......kkkk......|..kkkkkkkkkkkk..|..kssssssssssk..|..kkkkkkkkkkkk..|...kllllllllk...|...klsllsllsk...|...klsllsllsk...|...klsllsllsk...|...klsllsllsk...|...klsllsllsk...|...klsllsllsk...|...klsllsllsk...|...klsllsllsk...|...kllllllllk...|....kkkkkkkk....|................"),
  minas: I("................|.......kk.......|.......kk..y....|...k.kkkkky.k...|....kkkkkkkk....|...kkkwkkkkkk...|...kkwwkkkkkk...|.kkkkkkkkkkkkkk.|.kkkkkkkkkkkkkk.|...kkkkkkkkkk...|...kkkkkkkkkk...|....kkkkkkkk....|...k.kkkkkk.k...|.......kk.......|.......kk.......|................"),
  pincel: I("............nn..|...........nnnn.|..........nnnn..|.........nnnn...|........ssnn....|.......ssss.....|......rrss......|.....rrrr.......|....rrrrr.......|...rrrrr........|..rrrrr.........|.rrrrr..........|.rrr.....ttt....|.r.....ttttttt..|......ttttttttt.|........ttttt..."),
  pagina: I("..kkkkkkkkkkkk..|..kooooooooook..|..kooooooooook..|..kwwwwwwwwwwk..|..kwyyyywwwwwk..|..kwyyyywwvvwk..|..kwyyyywwwwwk..|..kwyyyywwvvwk..|..kwwwwwwwwwwk..|..kwvvvvvvvvwk..|..kwwwwwwwwwwk..|..kwvvvvvwwwwk..|..kwwwwwwwwwwk..|..kwvvvvvvvwwk..|..kwwwwwwwwwwk..|..kkkkkkkkkkkk.."),
  nebula: I("................|....oooooo......|...oyyoooooo....|..oyyooooooooyy.|..oyoooooooyyyk.|..oooooooyyykk..|.yoooyyyyykkoo..|yyyyyyykkkooooo.|yyykkkkoooooooo.|.kkkooooooooooo.|...ooooooooooo..|....oooooooooo..|.....oooooooo...|.......oooo.....|................|................"),
  libreta: I("................|...kkkkkkkkkkk..|..kyyyyyyyyyyk..|.kkyyyyyyyyyyk..|..kyvvvvvvvyyk..|.kkyyyyyyyyyyk..|..kyvvvvvyyyyk..|.kkyyyyyyyyyyk..|..kyvvvvvvyyyk..|.kkyyyyyyyyyyk..|..kyvvvvyyyyyk..|.kkyyyyyyyyyyk..|..kyyyyyyyyyyk..|...kkkkkkkkkkk..|................|................"),
  lupa: I("....kkkkk.......|..kkaaaaakk.....|.kaawwaaaaak....|.kawwaaaaaak....|kaawaaaaaaaak...|kaaaaaaaaaaak...|kaaaaaaaaaaak...|kaaaaaaaaaaak...|.kaaaaaaaaak....|.kaaaaaaaaak....|..kkaaaaakknn...|....kkkkk.nnnn..|..........nnnnn.|............nnnn|.............nnn|..............n."),
} as const;
export type Icono = keyof typeof ICONOS;
