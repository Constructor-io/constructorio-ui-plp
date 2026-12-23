import { EMITTED_EVENTS } from '../constants';

/**
 * Prefer notifyUrlChange(); use this only if you need to dispatch the event yourself.
 */
export const SPA_NAVIGATION_EVENT = EMITTED_EVENTS.SPA_NAVIGATION;

/**
 * Notify CioPlp that the URL has changed so it can re-render the grid if necessary.
 * Use this if you are managing URL changes yourself instead of wrapping setUrlWithPushState.
 * Note: This function must be called after the URL is updated so listeners read the new URL.
 */
export function notifyUrlChange(url?: string) {
  if (typeof window === 'undefined') return;

  // A custom event is used so host-app routers listening to popstate events don't trigger unexpected behavior.
  // eg. A Back / Forward navigation initiated on the browser
  window.dispatchEvent(
    new CustomEvent(SPA_NAVIGATION_EVENT, {
      detail: { url: url ?? window.location.href },
    }),
  );
}

/**
 * SPA navigation helper: update the URL without a full page reload
 * pushState throws a SecurityError for cross-origin URLs
 * Fallback to a full page navigation when the target origin differs or parsing fails
 */
export function setUrlWithPushState(newUrlWithEncodedState: string) {
  if (typeof window === 'undefined') return;

  let sameOrigin = false;
  try {
    const target = new URL(newUrlWithEncodedState, window.location.href);
    sameOrigin = target.origin === window.location.origin;
  } catch {
    sameOrigin = false;
  }

  if (!sameOrigin) {
    window.location.href = newUrlWithEncodedState;
    return;
  }

  const state = { url: newUrlWithEncodedState };
  try {
    window.history.pushState(state, '', newUrlWithEncodedState);
  } catch {
    window.location.href = newUrlWithEncodedState;
    return;
  }

  notifyUrlChange(newUrlWithEncodedState);
}
