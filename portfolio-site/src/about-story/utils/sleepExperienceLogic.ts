/**
 * Pure decoupled domain & math logic for the About story experience.
 * Kept DOM-independent so it can be verified with fast node:test unit tests.
 */

export function isSoftwareWebGLRenderer(rendererString: string): boolean {
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererString);
}

export function formatClockHour(hourIndex: number): string {
  const normalized = ((Math.floor(hourIndex) % 24) + 24) % 24;
  return normalized >= 10 ? `${normalized}:00` : `0${normalized}:00`;
}

export function getTunnelHeadlineForProgress(progress: number): string {
  if (progress < 0.3) {
    return 'Instruments Over Hype';
  }
  if (progress < 0.4) {
    return 'Honest Provenance';
  }
  return 'Independent Verifiers';
}

export interface InsightTrackerState {
  discoveredIndices: number[];
  totalInsights: number;
}

export function recordDiscoveredInsight(
  state: InsightTrackerState,
  insightIndex: number,
): InsightTrackerState {
  if (insightIndex < 0 || insightIndex >= state.totalInsights) {
    return state;
  }
  if (state.discoveredIndices.includes(insightIndex)) {
    return state;
  }
  return {
    ...state,
    discoveredIndices: [...state.discoveredIndices, insightIndex],
  };
}

export function formatInsightCounter(count: number): string {
  return String(Math.max(0, Math.floor(count))).padStart(2, '0');
}

export function generateSoundWavePoints(
  time: number,
  amplitude: number,
  frequency: number,
  pointsCount = 15,
): string {
  const pts: string[] = [];
  for (let i = 0; i <= pointsCount; i++) {
    const x = (i / pointsCount) * 10;
    const y = 2.5 + Math.sin((x / 10) * Math.PI * frequency + time) * amplitude * 0.25;
    pts.push(`${x.toFixed(3)},${y.toFixed(3)}`);
  }
  return pts.join(' ');
}

export function clampNumber(value: number, min: number, max: number): number {
  if (value <= min) return min;
  if (value >= max) return max;
  return value;
}

export interface CursorKinematics {
  scaleX: number;
  rotationDeg: number;
}

export function computeCursorKinematics(
  deltaX: number,
  deltaY: number,
  threshold = 20,
): CursorKinematics {
  const angleDeg = Math.round(Math.atan2(deltaY, deltaX) * (180 / Math.PI));
  const rx = clampNumber(Math.abs(deltaX) / threshold, 0, 1);
  const ry = clampNumber(Math.abs(deltaY) / threshold, 0, 1);
  const avg = (rx + ry) * 0.5;
  return {
    scaleX: 1 + avg * 2,
    rotationDeg: angleDeg,
  };
}

export function formatMediaTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function shouldAutostartFromSearch(search: string): boolean {
  const params = new URLSearchParams(search);
  return params.get('autostart') === '1';
}
