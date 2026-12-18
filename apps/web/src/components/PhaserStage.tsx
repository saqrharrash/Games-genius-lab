import { useEffect, useRef } from 'react';
import Phaser from 'phaser';

class ConveyorScene extends Phaser.Scene {
  private stripes: Phaser.GameObjects.Rectangle[] = [];
  private belt?: Phaser.GameObjects.Rectangle;

  constructor() {
    super('conveyor-stage');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
    this.drawScene();
    this.scale.on('resize', this.drawScene, this);
  }

  update(_time: number, delta: number): void {
    for (const stripe of this.stripes) {
      stripe.x -= delta * 0.08;
      if (stripe.x < -40) {
        stripe.x = this.scale.width + 40;
      }
    }
  }

  private drawScene(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    const beltY = Math.max(120, height * 0.34);

    this.belt?.destroy();
    for (const stripe of this.stripes) {
      stripe.destroy();
    }
    this.stripes = [];

    this.belt = this.add.rectangle(width / 2, beltY, width + 80, 28, 0x102f47, 0.9);
    this.belt.setStrokeStyle(2, 0x315d7d, 1);

    for (let x = -20; x < width + 80; x += 72) {
      const stripe = this.add.rectangle(x, beltY, 24, 28, 0x244b67, 0.85);
      stripe.setAngle(18);
      this.stripes.push(stripe);
    }
  }
}

export default function PhaserStage() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hostRef.current) {
      return undefined;
    }

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: hostRef.current,
      width: hostRef.current.clientWidth,
      height: hostRef.current.clientHeight,
      transparent: true,
      scene: [ConveyorScene],
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
      },
      fps: {
        target: 60,
        forceSetTimeOut: false
      }
    });

    return () => {
      game.destroy(true);
    };
  }, []);

  return <div ref={hostRef} className="phaser-stage" aria-hidden="true" />;
}
