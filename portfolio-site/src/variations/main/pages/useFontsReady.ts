import { useEffect, useState } from 'react';

export function useFontsReady(): boolean {
  const [ready, setReady] = useState(() =>
    typeof document === 'undefined' || !('fonts' in document),
  );

  useEffect(() => {
    if (ready) return;
    if (typeof document === 'undefined' || !('fonts' in document)) {
      setReady(true);
      return;
    }
    let alive = true;
    void document.fonts.ready.then(() => {
      if (alive) setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [ready]);

  return ready;
}
