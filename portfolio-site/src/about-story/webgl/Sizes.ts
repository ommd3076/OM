import { EventEmitter } from './EventEmitter';

export class Sizes extends EventEmitter {
  width: number;
  height: number;
  pixelRatio: number;
  mouse: { x: number; y: number };
  private isSoftwareGl: boolean;
  private onResizeBound: () => void;
  private onMouseMoveBound: (e: MouseEvent) => void;

  constructor(isSoftwareGl: boolean) {
    super();
    this.isSoftwareGl = isSoftwareGl;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.pixelRatio = isSoftwareGl ? 0.5 : Math.min(window.devicePixelRatio, 2);
    this.mouse = { x: this.width * 0.5, y: this.height * 0.5 };

    this.onResizeBound = () => {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.pixelRatio = this.isSoftwareGl ? 0.5 : Math.min(window.devicePixelRatio, 2);
      this.trigger('resize');
    };

    this.onMouseMoveBound = (e: MouseEvent) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    };

    window.addEventListener('resize', this.onResizeBound);
    window.addEventListener('mousemove', this.onMouseMoveBound, { passive: true });
  }

  destroy(): void {
    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('mousemove', this.onMouseMoveBound);
  }
}
