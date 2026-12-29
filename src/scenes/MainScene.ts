import Phaser from 'phaser';

export class MainScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Arc;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };
  private statusText!: Phaser.GameObjects.Text;

  constructor() {
    super('MainScene');
  }

  create(): void {
    const { width, height } = this.scale;
    const centerX = width / 2;
    const centerY = height / 2;

    this.add.rectangle(centerX, centerY, width, height, 0x111827);
    this.add.rectangle(centerX, centerY + 65, width * 0.82, height * 0.62, 0x1f2937, 0.9);

    this.add.text(48, 36, '金庸群侠传3 · 浏览器重制版', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '28px',
      color: '#f8fafc',
      fontStyle: 'bold',
    });

    this.add.text(50, 82, '基础启动场景已运行', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '18px',
      color: '#93c5fd',
    });

    this.add.text(centerX, height - 58, '使用方向键或 WASD 移动圆形角色', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '18px',
      color: '#cbd5e1',
    }).setOrigin(0.5);

    this.player = this.add.circle(centerX, centerY + 55, 22, 0xf59e0b);
    this.add.circle(centerX, centerY + 55, 11, 0xfef3c7).setAlpha(0.75);

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys('W,S,A,D') as typeof this.wasd;

    this.statusText = this.add.text(50, height - 45, '状态：已准备', {
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '16px',
      color: '#86efac',
    });
  }

  update(): void {
    const speed = 4;
    let x = 0;
    let y = 0;

    if (this.cursors?.left?.isDown || this.wasd?.left?.isDown) x -= 1;
    if (this.cursors?.right?.isDown || this.wasd?.right?.isDown) x += 1;
    if (this.cursors?.up?.isDown || this.wasd?.up?.isDown) y -= 1;
    if (this.cursors?.down?.isDown || this.wasd?.down?.isDown) y += 1;

    if (x !== 0 || y !== 0) {
      const length = Math.hypot(x, y);
      this.player.x += (x / length) * speed;
      this.player.y += (y / length) * speed;
      this.statusText.setText(`状态：移动中  X ${Math.round(this.player.x)}  Y ${Math.round(this.player.y)}`);
    }
  }
}
