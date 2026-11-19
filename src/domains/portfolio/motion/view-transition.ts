import { flushSync } from 'react-dom';

type TransitionDocument = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

/**
 * Executes a DOM/route state transition inside document.startViewTransition when supported,
 * and programmatically routes focus to the updated main container once finished.
 */
export function navigateWithTransition(updateRoute: () => void, focusTargetId?: string): void {
  const doc = document as TransitionDocument;
  const focusTarget = () => {
    if (!focusTargetId) return;
    document.getElementById(focusTargetId)?.focus({ preventScroll: true });
  };

  if (!doc.startViewTransition) {
    updateRoute();
    window.scrollTo({ top: 0, behavior: 'instant' });
    focusTarget();
    return;
  }

  const transition = doc.startViewTransition(() => {
    flushSync(updateRoute);
    window.scrollTo({ top: 0, behavior: 'instant' });
  });

  transition.finished.finally(focusTarget);
}
