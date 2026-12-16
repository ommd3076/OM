export interface MarqueeInputs {
  readonly paused: boolean;
  readonly hovered: boolean;
  readonly focused: boolean;
  readonly offscreen: boolean;
}

/** MN-04: the marquee stops while paused, under the pointer or focus, or when off screen. */
export function marqueeStopped(inputs: MarqueeInputs): boolean {
  return inputs.paused || inputs.hovered || inputs.focused || inputs.offscreen;
}
