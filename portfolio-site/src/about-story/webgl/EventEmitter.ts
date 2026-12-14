type Callback = (...args: unknown[]) => void;

export class EventEmitter {
  private callbacks: Record<string, Callback[]> = {};

  on(name: string, callback: Callback): this {
    if (!this.callbacks[name]) {
      this.callbacks[name] = [];
    }
    this.callbacks[name].push(callback);
    return this;
  }

  off(name: string, callback?: Callback): this {
    if (!this.callbacks[name]) return this;
    if (!callback) {
      delete this.callbacks[name];
    } else {
      this.callbacks[name] = this.callbacks[name].filter((cb) => cb !== callback);
    }
    return this;
  }

  trigger(name: string, args: unknown[] = []): void {
    const list = this.callbacks[name];
    if (!list) return;
    for (const cb of list) {
      cb(...args);
    }
  }
}
