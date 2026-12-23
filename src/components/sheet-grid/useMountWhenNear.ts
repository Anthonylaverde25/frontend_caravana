import { type RefObject, useEffect, useState } from 'react';

/**
 * True once the element comes near the visible area of its grid (the scrolling TableContainer),
 * and from then on. Lets a long sheet draw its off-screen rows as plain text and mount the costly
 * inputs only for the rows the user can reach, so opening a sheet of many rows does not block.
 */
export function useMountWhenNear(ref: RefObject<Element | null>, margin = 400): boolean {
  const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const element = ref.current;

    if (near || !element) return undefined;

    // As cards on a phone the grid does not scroll by itself: the page does.
    const frame = element.closest('.MuiTableContainer-root');
    const root = frame && frame.scrollHeight > frame.clientHeight ? frame : null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { root, rootMargin: `${margin}px 0px` }
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, [near, ref, margin]);

  return near;
}
