// Reacción de un muñeco del mundo al resolver una misión: saltito, giro, doble salto o
// meneo, con un emote distinto cada vez. Nunca repite la anterior.
import Phaser from "phaser";
import { EMOTE, charFrame, type CharName, type Dir, type EmoteName } from "../config";
import { sfx } from "../audio/sfx";
import { pickNoRepeat } from "../ui/moments";

const KINDS = ["hop", "spin", "double", "wiggle"] as const;
const EMOTES: EmoteName[] = ["brillo", "alegre", "corazon", "idea", "musica"];
let lastKind: (typeof KINDS)[number] | undefined;
let lastEmote: EmoteName | undefined;

function hop(scene: Phaser.Scene, s: Phaser.GameObjects.Sprite): void {
  const y = s.y;
  scene.tweens.add({ targets: s, y: y - 3, duration: 110, yoyo: true, repeat: 1, ease: "Stepped", easeParams: [3], onComplete: () => s.setY(y) });
}

export function worldReact(scene: Phaser.Scene, s: Phaser.GameObjects.Sprite, who: CharName): void {
  const kind = pickNoRepeat(KINDS, lastKind);
  lastKind = kind;
  const emote = pickNoRepeat(EMOTES, lastEmote);
  lastEmote = emote;
  const top = s.getTopCenter();
  const e = scene.add.sprite(top.x!, top.y! - 7, "emotes", EMOTE[emote]).setDepth(20003);
  scene.tweens.add({ targets: e, y: e.y - 3, duration: 200, ease: "Back.Out" });
  scene.time.delayedCall(1500, () => e.destroy());
  sfx("step");
  if (kind === "hop") hop(scene, s);
  else if (kind === "double") {
    hop(scene, s);
    scene.time.delayedCall(260, () => hop(scene, s));
  } else if (kind === "spin") {
    const dirs: Dir[] = ["left", "up", "right", "down"];
    dirs.forEach((d, i) => scene.time.delayedCall(80 * (i + 1), () => s.setFrame(charFrame(who, d))));
    scene.time.delayedCall(360, () => hop(scene, s));
  } else {
    scene.tweens.add({ targets: s, angle: { from: -10, to: 10 }, duration: 90, yoyo: true, repeat: 2, ease: "Stepped", easeParams: [2], onComplete: () => s.setAngle(0) });
  }
}
