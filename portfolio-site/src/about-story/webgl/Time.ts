import { EventEmitter } from './EventEmitter';

export class Time extends EventEmitter {
  start: number;
  current: number;
  elapsed: number;
  delta: number;
  private rafId = 0;
  private timeoutId = 0;
  private destroyed = false;
  private afterDrawScheduler: ((cb: () => void) => void) | null = null;

  constructor() {
    super();
    this.start = Date.now();
    this.current = this.start;
    this.elapsed = 0;
    this.delta = 16;
  }

  startLoop(afterDrawScheduler: ((cb: () => void) => void) | null): void {
    this.afterDrawScheduler = afterDrawScheduler;
    this.scheduleNext();
  }

  private scheduleNext(): void {
    if (this.destroyed) return;
    if (this.afterDrawScheduler) {
      this.afterDrawScheduler(() => {
        if (!this.destroyed) {
          this.tick();
        }
      });
    } else {
      this.rafId = window.requestAnimationFrame(() => this.tick());
    }
  }

  private tick(): void {
    if (this.destroyed) return;
    const now = Date.now();
    this.delta = Math.min(now - this.current, 100);
    this.current = now;
    this.elapsed = this.current - this.start;
    this.trigger('tick');
    this.scheduleNext();
  }

  destroy(): void {
    this.destroyed = true;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.timeoutId) {
      window.clearTimeout(this.timeoutId);
      this.timeoutId = 0;
    }
  }
}
