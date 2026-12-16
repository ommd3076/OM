import { useEffect } from 'react';
import { startSmooth } from './smooth';

export function SmoothScrollHome() {
  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    return startSmooth();
  }, []);

  return null;
}
