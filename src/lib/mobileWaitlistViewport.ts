const TYPING_VIEWPORT =
  "width=device-width, initial-scale=1, minimum-scale=0.5, maximum-scale=5, user-scalable=yes, viewport-fit=cover";

export const WAITLIST_TYPING_ATTR = "data-waitlist-typing";
export const RESTORE_VIEWPORT_EVENT = "classify:restore-viewport";

export function isMobileFitLayout(): boolean {
  return document.documentElement.dataset.viewportFit === "true";
}

export function isWaitlistTyping(): boolean {
  return document.documentElement.dataset.waitlistTyping === "true";
}

export function getViewportMeta(): HTMLMetaElement | null {
  return document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
}

/** Readable viewport for keyboard entry and pinch-zoom on small screens. */
export function enableWaitlistTypingViewport(): void {
  const meta = getViewportMeta();
  if (!meta) return;

  meta.content = TYPING_VIEWPORT;
  document.documentElement.dataset.waitlistTyping = "true";
}

export function disableWaitlistTypingViewport(): void {
  if (!document.documentElement.dataset.waitlistTyping) return;

  delete document.documentElement.dataset.waitlistTyping;
  window.dispatchEvent(new CustomEvent(RESTORE_VIEWPORT_EVENT));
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
