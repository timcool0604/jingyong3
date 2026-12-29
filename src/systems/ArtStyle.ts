import Phaser from 'phaser';

/**
 * First-pass procedural art palette from docs/ART_STYLE.md.
 * The helpers intentionally use Phaser Graphics so the visual language can be
 * reviewed in the running game before final texture atlases are produced.
 */
export const ART_COLORS = {
  inkBlue: 0x132238,
  stoneGray: 0x526575,
  bambooGreen: 0x4c7a62,
  pineGreen: 0x285345,
  ferryBlue: 0x3f6f86,
  cinnabar: 0xb84a42,
  warmGold: 0xd9a441,
  ricePaper: 0xe6d5b8,
  mistWhite: 0xd6e1e2,
  purpleGray: 0x6b4c68,
  woodBrown: 0x72513e,
  darkWood: 0x392b2a,
  shadow: 0x0b1520,
} as const;

export type CharacterStyle = 'hero' | 'elder' | 'bandit' | 'ferry' | 'wolf';

export function addPaperPanel(scene: Phaser.Scene, x: number, y: number, width: number, height: number, alpha = 0.94): Phaser.GameObjects.Rectangle {
  return scene.add.rectangle(x, y, width, height, ART_COLORS.inkBlue, alpha)
    .setStrokeStyle(2, ART_COLORS.stoneGray, 0.95);
}

export function addGoldMarker(scene: Phaser.Scene, x: number, y: number, label = '◆'): Phaser.GameObjects.Container {
  const marker = scene.add.container(x, y);
  const glow = scene.add.circle(0, 0, 18, ART_COLORS.warmGold, 0.16);
  const diamond = scene.add.star(0, 0, 4, 9, 16, ART_COLORS.warmGold, 0.95).setStrokeStyle(1, ART_COLORS.ricePaper, 0.9);
  const text = scene.add.text(0, 0, label, {
    fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '12px', color: '#132238', fontStyle: 'bold',
  }).setOrigin(0.5);
  marker.add([glow, diamond, text]);
  scene.tweens.add({ targets: marker, y: y - 5, duration: 850, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  return marker;
}

export function drawWuxiaCharacter(scene: Phaser.Scene, x: number, y: number, style: CharacterStyle): Phaser.GameObjects.Container {
  const root = scene.add.container(x, y);
  const graphics = scene.add.graphics();
  graphics.fillStyle(ART_COLORS.shadow, 0.28);
  graphics.fillEllipse(0, 31, 56, 16);

  if (style === 'wolf') {
    graphics.fillStyle(ART_COLORS.pineGreen, 1);
    graphics.fillTriangle(-30, 13, 30, 13, 12, -26);
    graphics.fillStyle(ART_COLORS.stoneGray, 1);
    graphics.fillTriangle(-22, -18, -8, -39, 0, -17);
    graphics.fillTriangle(22, -18, 8, -39, 0, -17);
    graphics.fillStyle(ART_COLORS.ricePaper, 1);
    graphics.fillCircle(-11, -6, 3);
    graphics.fillCircle(11, -6, 3);
    graphics.lineStyle(3, ART_COLORS.ricePaper, 0.8);
    graphics.lineBetween(-20, 7, -31, 19);
    graphics.lineBetween(20, 7, 31, 19);
  } else {
    const body = style === 'hero' ? ART_COLORS.stoneGray : style === 'elder' ? ART_COLORS.woodBrown : style === 'bandit' ? ART_COLORS.cinnabar : ART_COLORS.ferryBlue;
    const trim = style === 'hero' ? ART_COLORS.cinnabar : style === 'elder' ? ART_COLORS.ricePaper : style === 'bandit' ? ART_COLORS.darkWood : ART_COLORS.woodBrown;
    graphics.fillStyle(body, 1);
    graphics.fillTriangle(-27, 25, 27, 25, 17, -12);
    graphics.fillStyle(trim, 1);
    graphics.fillRoundedRect(-17, -12, 34, 40, 7);
    graphics.fillStyle(ART_COLORS.ricePaper, 1);
    graphics.fillCircle(0, -29, 13);
    graphics.fillStyle(ART_COLORS.darkWood, 1);
    graphics.fillRect(-14, -43, 28, 7);
    graphics.fillRect(-3, -53, 6, 13);
    if (style === 'hero') {
      graphics.lineStyle(3, ART_COLORS.warmGold, 1);
      graphics.lineBetween(18, -5, 39, 20);
      graphics.lineStyle(2, ART_COLORS.ricePaper, 0.9);
      graphics.lineBetween(-11, 2, 11, 2);
    } else if (style === 'elder') {
      graphics.lineStyle(3, ART_COLORS.ricePaper, 0.95);
      graphics.lineBetween(-7, -13, 0, 5);
      graphics.lineBetween(7, -13, 0, 5);
    } else if (style === 'bandit') {
      graphics.lineStyle(4, ART_COLORS.darkWood, 1);
      graphics.lineBetween(18, -1, 39, 27);
      graphics.fillStyle(ART_COLORS.warmGold, 1);
      graphics.fillCircle(0, 10, 4);
    } else {
      graphics.fillStyle(ART_COLORS.darkWood, 1);
      graphics.fillRoundedRect(-28, 13, 56, 10, 4);
      graphics.lineStyle(2, ART_COLORS.ricePaper, 0.8);
      graphics.lineBetween(-12, 9, 12, 9);
    }
  }

  root.add(graphics);
  return root;
}

export function drawVillageBackdrop(scene: Phaser.Scene, width: number, height: number, centerX: number, centerY: number): void {
  scene.add.rectangle(centerX, centerY, width, height, ART_COLORS.bambooGreen);
  scene.add.rectangle(centerX, centerY - 78, width, 210, ART_COLORS.pineGreen, 0.8);
  scene.add.rectangle(centerX, centerY + 94, width - 76, height - 174, ART_COLORS.bambooGreen, 0.96);

  const path = scene.add.graphics();
  path.fillStyle(ART_COLORS.stoneGray, 1);
  path.fillRoundedRect(centerX - 535, centerY + 35, 1070, 118, 20);
  path.fillRoundedRect(centerX - 300, centerY - 230, 120, 480, 18);
  path.fillRoundedRect(centerX + 180, centerY - 230, 120, 480, 18);
  path.lineStyle(2, ART_COLORS.ricePaper, 0.22);
  for (let i = -490; i <= 490; i += 64) path.lineBetween(centerX + i, centerY + 17, centerX + i + 32, centerY + 17);

  const mist = scene.add.graphics();
  mist.fillStyle(ART_COLORS.mistWhite, 0.08);
  mist.fillEllipse(centerX - 320, centerY - 115, 430, 110);
  mist.fillEllipse(centerX + 350, centerY - 150, 420, 130);
}

export function drawBattleBackdrop(scene: Phaser.Scene, width: number, height: number): void {
  scene.add.rectangle(width / 2, height / 2, width, height, ART_COLORS.inkBlue);
  scene.add.rectangle(width / 2, 186, width - 84, 292, ART_COLORS.ferryBlue, 0.72);
  const ridge = scene.add.graphics();
  ridge.fillStyle(ART_COLORS.pineGreen, 0.82);
  ridge.fillTriangle(0, 332, 270, 92, 530, 332);
  ridge.fillTriangle(430, 332, 760, 76, 1120, 332);
  ridge.fillTriangle(970, 332, 1160, 140, width, 332);
  ridge.fillStyle(ART_COLORS.mistWhite, 0.12);
  ridge.fillEllipse(width / 2, 185, width - 160, 80);
  scene.add.rectangle(width / 2, 446, width - 84, 176, ART_COLORS.shadow, 0.82)
    .setStrokeStyle(2, ART_COLORS.stoneGray, 0.85);
  const floor = scene.add.graphics();
  floor.fillStyle(ART_COLORS.stoneGray, 0.3);
  floor.fillEllipse(width * 0.26, 414, 320, 52);
  floor.fillEllipse(width * 0.74, 414, 320, 52);
}
