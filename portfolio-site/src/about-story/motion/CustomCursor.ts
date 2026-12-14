import gsap from 'gsap';
import { computeCursorKinematics } from '../utils/sleepExperienceLogic';

export class CustomCursor {
  private pos = { x: 0, y: 0 };
  private ratio = 0.25;
  private threshold = 20;
  private cursorEl: HTMLElement | null = null;
  private cursorBg: HTMLElement | null = null;
  private cleanupFns: Array<() => void> = [];

  constructor() {
    if (window.innerWidth < 1025) return;
    this.cursorEl = document.querySelector<HTMLElement>('.cursor-insight');
    this.cursorBg = document.querySelector<HTMLElement>('.cursor-insight__follow');

    const hoverables = document.querySelectorAll<HTMLElement>('[data-iscursor]');
    hoverables.forEach((el) => {
      const onEnter = () => this.cursorEl?.classList.add('is-cursor');
      const onLeave = () => this.cursorEl?.classList.remove('is-cursor');
      el.addEventListener('mouseenter', onEnter);
      el.addEventListener('mouseleave', onLeave);
      this.cleanupFns.push(() => {
        el.removeEventListener('mouseenter', onEnter);
        el.removeEventListener('mouseleave', onLeave);
      });
    });
  }

  update(mouse: { x: number; y: number }): void {
    if (!this.cursorEl || !this.cursorBg) return;
    const lastX = this.pos.x;
    const lastY = this.pos.y;
    this.pos.x += (mouse.x - this.pos.x) * this.ratio;
    this.pos.y += (mouse.y - this.pos.y) * this.ratio;

    const dx = mouse.x - lastX;
    const dy = mouse.y - lastY;
    const { scaleX, rotationDeg } = computeCursorKinematics(dx, dy, this.threshold);

    gsap.set(this.cursorBg, {
      scaleX: String(scaleX),
      rotation: String(rotationDeg),
    });
    gsap.to(this.cursorEl, {
      duration: 1.2,
      ease: 'expo.out',
      x: mouse.x,
      y: mouse.y,
    });
  }

  destroy(): void {
    this.cleanupFns.forEach((fn) => fn());
    this.cleanupFns = [];
  }
}
