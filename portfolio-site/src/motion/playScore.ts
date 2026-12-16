export interface Step {
  readonly el: Element;
  readonly keyframes: Keyframe[];
  readonly delay: number;
  readonly duration: number;
  readonly easing: string;
}

const ALLOWED_KEYS = new Set([
  'transform',
  'opacity',
  'clipPath',
  'clip-path',
  'strokeDashoffset',
  'stroke-dashoffset',
  'offset',
  'easing',
  'composite',
]);

function assertAllowedKeyframes(keyframes: readonly Keyframe[]): void {
  if (!import.meta.env.DEV) return;
  for (const frame of keyframes) {
    for (const key of Object.keys(frame)) {
      if (!ALLOWED_KEYS.has(key)) {
        throw new Error(`Disallowed animated property in playScore: ${key}`);
      }
    }
  }
}

export function playScore(steps: readonly Step[]): Animation[] {
  const animations: Animation[] = [];
  for (const step of steps) {
    assertAllowedKeyframes(step.keyframes);
    if (typeof step.el.animate === 'function') {
      const anim = step.el.animate(step.keyframes, {
        delay: step.delay,
        duration: step.duration,
        easing: step.easing,
        fill: 'both',
      });
      animations.push(anim);
    }
  }
  return animations;
}

export function cancelAll(anims: readonly Animation[]): void {
  for (const anim of anims) {
    anim.cancel();
  }
}
