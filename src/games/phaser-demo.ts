import Phaser from 'phaser';

/** Demo 2D: toque/clique para pular e coletar as estrelas. */
export function startPhaserDemo(parent: HTMLElement): () => void {
  class DemoScene extends Phaser.Scene {
    private player!: Phaser.GameObjects.Arc;
    private score = 0;
    private label!: Phaser.GameObjects.Text;

    create(): void {
      const { width, height } = this.scale;
      this.add.rectangle(0, 0, width, height, 0x141a33).setOrigin(0);
      this.label = this.add.text(16, 16, 'Estrelas: 0 — toque para pular', {
        fontSize: '20px',
        color: '#ffffff',
      });
      this.player = this.add.circle(width / 2, height - 90, 26, 0xffcc33);
      this.physics.add.existing(this.player);
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      body.setCollideWorldBounds(true);
      body.setGravityY(900);

      const spawnStar = (): void => {
        const star = this.add.star(
          Phaser.Math.Between(40, width - 40),
          Phaser.Math.Between(80, height - 220),
          5, 10, 20, 0xffe066,
        );
        this.physics.add.existing(star);
        this.physics.add.overlap(this.player, star, () => {
          star.destroy();
          this.score += 1;
          this.label.setText(`Estrelas: ${this.score} — toque para pular`);
          spawnStar();
        });
      };
      spawnStar();

      this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        body.setVelocity(pointer.x < width / 2 ? -260 : 260, -560);
      });
    }
  }

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#141a33',
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    physics: { default: 'arcade' },
    scene: DemoScene,
  });

  return () => game.destroy(true);
}
