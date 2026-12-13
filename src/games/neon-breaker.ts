import Phaser from 'phaser';

/**
 * Neon Breaker — quebra-blocos neon feito com a skill create-mobile-game.
 * Controle: arrastar o dedo (ou mouse) move a raquete. Quebre todos os
 * blocos para passar de fase; a bola acelera a cada fase. 3 vidas.
 */
export function startNeonBreaker(parent: HTMLElement): () => void {
  const COLORS = [0xff2e88, 0xff8a00, 0xffe600, 0x00e676, 0x00b0ff, 0x7c4dff];

  class BreakerScene extends Phaser.Scene {
    private paddle!: Phaser.GameObjects.Rectangle;
    private ball!: Phaser.GameObjects.Arc;
    private bricks!: Phaser.Physics.Arcade.StaticGroup;
    private scoreText!: Phaser.GameObjects.Text;
    private livesText!: Phaser.GameObjects.Text;
    private message!: Phaser.GameObjects.Text;
    private score = 0;
    private lives = 3;
    private level = 1;
    private launched = false;
    private over = false;

    create(): void {
      const { width, height } = this.scale;
      this.add.rectangle(0, 0, width, height, 0x0b0e1a).setOrigin(0);
      this.physics.world.setBounds(0, 0, width, height);
      this.physics.world.setBoundsCollision(true, true, true, false);

      this.scoreText = this.add.text(16, 14, 'Pontos: 0', {
        fontSize: '20px',
        color: '#ffffff',
        fontStyle: 'bold',
      });
      this.livesText = this.add
        .text(width - 16, 14, '❤❤❤', { fontSize: '20px', color: '#ff2e88' })
        .setOrigin(1, 0);
      this.message = this.add
        .text(width / 2, height * 0.62, 'Arraste para mover\nToque para lançar a bola', {
          fontSize: '22px',
          color: '#aab4ff',
          align: 'center',
        })
        .setOrigin(0.5);

      this.paddle = this.add.rectangle(width / 2, height - 56, 110, 16, 0x00e5ff);
      this.physics.add.existing(this.paddle, true);
      this.ball = this.add.circle(width / 2, height - 76, 9, 0xffffff);
      this.physics.add.existing(this.ball);
      const ballBody = this.ball.body as Phaser.Physics.Arcade.Body;
      ballBody.setCircle(9);
      ballBody.setBounce(1, 1);
      ballBody.setCollideWorldBounds(true);

      this.bricks = this.physics.add.staticGroup();
      this.buildBricks();

      this.physics.add.collider(this.ball, this.paddle, () => this.bounceOffPaddle());
      this.physics.add.collider(this.ball, this.bricks, (_ball, brick) => {
        (brick as Phaser.GameObjects.Rectangle).destroy();
        this.score += 10;
        this.scoreText.setText(`Pontos: ${this.score}`);
        if (this.bricks.countActive(true) === 0) this.nextLevel();
      });

      this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
        this.movePaddle(pointer.x);
      });
      this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        this.movePaddle(pointer.x);
        if (this.over) {
          this.scene.restart();
          this.score = 0;
          this.lives = 3;
          this.level = 1;
          this.over = false;
          this.launched = false;
        } else if (!this.launched) {
          this.launch();
        }
      });
    }

    private buildBricks(): void {
      const { width } = this.scale;
      const cols = 7;
      const rows = Math.min(4 + this.level, 7);
      const gap = 6;
      const brickW = (width - gap * (cols + 1)) / cols;
      const brickH = 24;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = gap + brickW / 2 + col * (brickW + gap);
          const y = 70 + row * (brickH + gap);
          const brick = this.add.rectangle(x, y, brickW, brickH, COLORS[row % COLORS.length]);
          this.bricks.add(brick);
        }
      }
      this.bricks.refresh();
    }

    private movePaddle(x: number): void {
      const { width } = this.scale;
      const clamped = Phaser.Math.Clamp(x, 55, width - 55);
      this.paddle.x = clamped;
      (this.paddle.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
      if (!this.launched && !this.over) {
        this.ball.x = clamped;
      }
    }

    private launch(): void {
      this.launched = true;
      this.message.setText('');
      const speed = 330 + (this.level - 1) * 45;
      const angle = Phaser.Math.Between(-35, 35);
      const body = this.ball.body as Phaser.Physics.Arcade.Body;
      body.setVelocity(speed * Math.sin(Phaser.Math.DegToRad(angle)), -speed);
    }

    private bounceOffPaddle(): void {
      const body = this.ball.body as Phaser.Physics.Arcade.Body;
      const offset = Phaser.Math.Clamp((this.ball.x - this.paddle.x) / 55, -1, 1);
      const speed = Math.min(body.velocity.length() * 1.02, 620);
      body.setVelocity(offset * speed * 0.85, -Math.abs(speed * 0.9));
    }

    private resetBall(): void {
      this.launched = false;
      const body = this.ball.body as Phaser.Physics.Arcade.Body;
      body.setVelocity(0, 0);
      this.ball.setPosition(this.paddle.x, this.scale.height - 76);
      this.message.setText('Toque para lançar a bola');
    }

    private nextLevel(): void {
      this.level += 1;
      this.buildBricks();
      this.resetBall();
      this.message.setText(`Fase ${this.level}!\nToque para lançar a bola`);
    }

    update(): void {
      if (this.launched && this.ball.y > this.scale.height + 20) {
        this.lives -= 1;
        this.livesText.setText('❤'.repeat(Math.max(this.lives, 0)));
        if (this.lives <= 0) {
          this.over = true;
          this.launched = false;
          (this.ball.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
          this.message.setText(`Fim de jogo!\nPontos: ${this.score}\nToque para jogar de novo`);
        } else {
          this.resetBall();
        }
      }
    }
  }

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#0b0e1a',
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    physics: { default: 'arcade' },
    scene: BreakerScene,
  });
  return () => game.destroy(true);
}
