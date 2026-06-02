export const DESIGN_WIDTH = 1440;

const TYPING_VIEWPORT =
  "width=device-width, initial-scale=1, minimum-scale=0.1, maximum-scale=5, user-scalable=yes, viewport-fit=cover";

export const RESTORE_VIEWPORT_EVENT = "classify:restore-viewport";

/** Last mobile-fit meta string (used to restore after waitlist focus, without recomputing). */
let savedMobileFitViewport: string | null = null;

export function isMobileFitLayout(): boolean {
  return document.documentElement.dataset.viewportFit === "true";
}

export function isWaitlistTyping(): boolean {
  return document.documentElement.dataset.waitlistTyping === "true";
}

export function getViewportMeta(): HTMLMetaElement | null {
  return document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
}

export function getVisualZoomScale(): number {
  return window.visualViewport?.scale ?? 1;
}

/** True when the user has pinch-zoomed away from the layout initial scale. */
export function isUserZoomed(threshold = 0.06): boolean {
  return Math.abs(getVisualZoomScale() - 1) > threshold;
}

export function buildMobileFitViewportContent(layoutWidth = DESIGN_WIDTH): string {
  const viewportWidth = window.innerWidth;
  const initialScale = Number((viewportWidth / layoutWidth).toFixed(4));

  return [
    `width=${layoutWidth}`,
    `initial-scale=${initialScale}`,
    "minimum-scale=0.1",
    "maximum-scale=5",
    "user-scalable=yes",
    "viewport-fit=cover",
  ].join(", ");
}

type ApplyViewportOptions = {
  /** Re-apply even if the user has pinch-zoomed (orientation change, bfcache). */
  force?: boolean;
};

export function applyMobileFitViewport(
  layoutWidth = DESIGN_WIDTH,
  options: ApplyViewportOptions = {},
): void {
  if (isWaitlistTyping()) return;
  if (!options.force && isUserZoomed()) return;

  const meta = getViewportMeta();
  if (!meta) return;

  const content = buildMobileFitViewportContent(layoutWidth);
  savedMobileFitViewport = content;

  if (meta.content !== content) {
    meta.content = content;
  }

  document.documentElement.dataset.viewportFit = "true";
}

export function applyDesktopViewport(): void {
  const meta = getViewportMeta();
  if (!meta) return;

  const content =
    "width=device-width, initial-scale=1, minimum-scale=0.1, maximum-scale=5, user-scalable=yes, viewport-fit=cover";

  if (meta.content !== content) {
    meta.content = content;
  }

  delete document.documentElement.dataset.viewportFit;
  delete document.documentElement.dataset.waitlistTyping;
  savedMobileFitViewport = null;
}

/** Readable viewport for keyboard entry; restores exact prior mobile-fit meta on blur. */
export function enableWaitlistTypingViewport(): void {
  const meta = getViewportMeta();
  if (!meta || !isMobileFitLayout()) return;

  savedMobileFitViewport = meta.content;
  meta.content = TYPING_VIEWPORT;
  document.documentElement.dataset.waitlistTyping = "true";
}

export function disableWaitlistTypingViewport(): void {
  if (!isWaitlistTyping()) return;

  delete document.documentElement.dataset.waitlistTyping;

  const meta = getViewportMeta();
  if (!meta) return;

  // Restore the exact meta from before focus — defer if the user is still pinch-zoomed.
  if (savedMobileFitViewport) {
    if (!isUserZoomed()) {
      meta.content = savedMobileFitViewport;
    }
    return;
  }

  if (!isUserZoomed()) {
    applyMobileFitViewport(DESIGN_WIDTH, { force: true });
  }
}

export function isWaitlistField(
  target: EventTarget | null,
): target is HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

/** Keep the focused field clear of the on-screen keyboard. */
export function scrollFieldIntoView(field: HTMLElement): void {
  field.scrollIntoView({ block: "center", inline: "nearest", behavior: "auto" });

  const vv = window.visualViewport;
  if (!vv) return;

  const rect = field.getBoundingClientRect();
  const visibleBottom = vv.offsetTop + vv.height;
  const padding = 16;
  const overlap = rect.bottom + padding - visibleBottom;

  if (overlap > 0) {
    window.scrollBy({ top: overlap, left: 0, behavior: "auto" });
  }
}

/** If typing mode was left on the wrong meta while zoomed, fix when zoom returns to ~1. */
export function reconcileViewportAfterZoom(): void {
  if (isWaitlistTyping()) return;

  const meta = getViewportMeta();
  if (!meta) return;

  if (meta.content === TYPING_VIEWPORT && isMobileFitLayout() && savedMobileFitViewport) {
    meta.content = savedMobileFitViewport;
    return;
  }

  if (isMobileFitLayout() && !isUserZoomed() && savedMobileFitViewport) {
    if (meta.content !== savedMobileFitViewport) {
      meta.content = savedMobileFitViewport;
    }
  }
}
