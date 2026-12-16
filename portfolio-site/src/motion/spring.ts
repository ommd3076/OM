export interface SpringConfig {
  readonly stiffness: number;
  readonly damping: number;
  readonly mass?: number;
}

export interface SpringState {
  position: number;
  velocity: number;
}

/** Advance one step. dt in seconds. Critically damped when damping equals 2 * sqrt(stiffness * mass). */
export function stepSpring(state: SpringState, target: number, config: SpringConfig, dt: number): SpringState {
  const mass = config.mass ?? 1;
  const force = -config.stiffness * (state.position - target) - config.damping * state.velocity;
  const velocity = state.velocity + (force / mass) * dt;
  return { position: state.position + velocity * dt, velocity };
}
