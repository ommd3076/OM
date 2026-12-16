const SOUND_KEY = 'menu.sound';
const PIXELS_KEY = 'menu.pixels';

export function getSoundPref(): boolean {
  try {
    return window.localStorage.getItem(SOUND_KEY) === 'on';
  } catch {
    return false;
  }
}

export function setSoundPref(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_KEY, enabled ? 'on' : 'off');
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function getPixelsPref(): boolean {
  try {
    const val = window.localStorage.getItem(PIXELS_KEY);
    return val === null ? true : val !== 'off';
  } catch {
    return true;
  }
}

export function setPixelsPref(enabled: boolean): void {
  try {
    window.localStorage.setItem(PIXELS_KEY, enabled ? 'on' : 'off');
  } catch {
    // Ignore storage errors in restricted environments
  }
}
