export class Ripples {
  readonly width: number;
  readonly height: number;
  readonly pixels: Uint8Array;
  private current: Float32Array;
  private previous: Float32Array;
  private elapsed = 0;
  private remaining = 0;

  constructor(aspect: number) {
    this.height = 120;
    this.width = Math.max(32, Math.min(320, Math.round(aspect * this.height)));
    const size = this.width * this.height;
    this.current = new Float32Array(size);
    this.previous = new Float32Array(size);
    this.pixels = new Uint8Array(size * 2).fill(128);
  }

  touch(u: number, v: number, force: number, radius: number) {
    const x = u * this.width,
      y = v * this.height;
    const top = Math.max(1, Math.floor(y - radius));
    const bottom = Math.min(this.height - 2, Math.ceil(y + radius));
    const left = Math.max(1, Math.floor(x - radius));
    const right = Math.min(this.width - 2, Math.ceil(x + radius));
    for (let row = top; row <= bottom; row++) {
      for (let col = left; col <= right; col++) {
        const weight = Math.max(
          0,
          1 - ((col - x) ** 2 + (row - y) ** 2) / (radius * radius),
        );
        const i = row * this.width + col;
        this.previous[i] = this.previous[i]! - force * weight * weight;
      }
    }
    this.remaining = 155;
  }

  advance(ms: number) {
    if (!this.remaining) return false;
    this.elapsed += Math.min(ms, 65);
    if (this.elapsed < 1000 / 72) return false;
    const w = this.width;
    while (this.elapsed >= 1000 / 72 && this.remaining > 0) {
      this.elapsed -= 1000 / 72;
      const a = this.current,
        b = this.previous;
      for (let row = 1; row < this.height - 1; row++) {
        for (let i = row * w + 1; i < (row + 1) * w - 1; i++) {
          const laplacian =
            a[i - 1]! + a[i + 1]! + a[i - w]! + a[i + w]! - 4 * a[i]!;
          b[i] = a[i]! + (a[i]! - b[i]!) * 0.955 + laplacian * 0.43;
        }
      }
      this.previous = a;
      this.current = b;
      this.remaining--;
    }
    if (!this.remaining) {
      this.current.fill(0);
      this.previous.fill(0);
      this.pixels.fill(128);
      return true;
    }
    const a = this.current;
    for (let i = w + 1; i < a.length - w - 1; i++) {
      this.pixels[i * 2] = Math.min(
        255,
        Math.max(0, Math.round(128 + 58 * (a[i + 1]! - a[i - 1]!))),
      );
      this.pixels[i * 2 + 1] = Math.min(
        255,
        Math.max(0, Math.round(128 + 58 * (a[i + w]! - a[i - w]!))),
      );
    }
    return true;
  }
}
