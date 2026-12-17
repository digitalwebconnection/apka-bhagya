import { rgba, type RGB } from "./math";

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  color: RGB;
  size: number;
}

export class Sparks {
  private particles: SparkParticle[] = [];

  get active(): boolean {
    return this.particles.length > 0;
  }

  add(
    x: number,
    y: number,
    count: number,
    colors: readonly RGB[],
    options: {
      angle?: number;
      spread?: number;
      speed?: readonly [number, number];
      life?: readonly [number, number];
    } = {},
  ): void {
    const baseAngle = options.angle ?? 0;
    const spread = options.spread ?? Math.PI * 2;
    const [minSpeed, maxSpeed] = options.speed ?? [60, 180];
    const [minLife, maxLife] = options.life ?? [0.4, 0.85];

    for (let i = 0; i < count; i++) {
      const a = baseAngle + (Math.random() - 0.5) * spread;
      const spd = minSpeed + Math.random() * (maxSpeed - minSpeed);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        age: 0,
        life: minLife + Math.random() * (maxLife - minLife),
        color: colors[i % colors.length] ?? [250, 204, 21],
        size: 1.4 + Math.random() * 1.4,
      });
    }
  }

  step(context: CanvasRenderingContext2D, delta: number): void {
    let write = 0;
    for (const p of this.particles) {
      p.age += delta;
      if (p.age >= p.life) continue;
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.vx *= 0.94;
      p.vy *= 0.94;
      const alpha = 1 - p.age / p.life;
      context.fillStyle = rgba(p.color, alpha);
      context.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      this.particles[write++] = p;
    }
    this.particles.length = write;
  }
}
