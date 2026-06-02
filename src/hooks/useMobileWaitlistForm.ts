"use client";

import { useLayoutEffect, useRef } from "react";
import {
  disableWaitlistTypingViewport,
  enableWaitlistTypingViewport,
  isMobileFitLayout,
  isWaitlistField,
  scrollFieldIntoView,
} from "@/lib/mobileWaitlistViewport";

/**
 * On mobile scaled layout, swap to a device-width viewport while the waitlist
 * is focused so fields are tappable, the keyboard does not fight layout, and
 * pinch-zoom stays available.
 */
export function useMobileWaitlistForm() {
  const formRef = useRef<HTMLFormElement>(null);

  useLayoutEffect(() => {
    const form = formRef.current;
    if (!form) return;

    let scrollRaf = 0;

    const scheduleScrollIntoView = (field: HTMLElement) => {
      cancelAnimationFrame(scrollRaf);
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = requestAnimationFrame(() => scrollFieldIntoView(field));
      });
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (!isWaitlistField(event.target) || !form.contains(event.target)) return;
      if (!isMobileFitLayout()) return;

      enableWaitlistTypingViewport();
      scheduleScrollIntoView(event.target);
    };

    const handleFocusOut = () => {
      requestAnimationFrame(() => {
        const active = document.activeElement;
        if (form.contains(active)) return;
        if (!isMobileFitLayout()) return;
        disableWaitlistTypingViewport();
      });
    };

    const handleVisualViewportChange = () => {
      const active = document.activeElement;
      if (!isWaitlistField(active) || !form.contains(active)) return;
      if (!isMobileFitLayout()) return;
      scheduleScrollIntoView(active);
    };

    form.addEventListener("focusin", handleFocusIn);
    form.addEventListener("focusout", handleFocusOut);
    window.visualViewport?.addEventListener("resize", handleVisualViewportChange);
    window.visualViewport?.addEventListener("scroll", handleVisualViewportChange);

    return () => {
      cancelAnimationFrame(scrollRaf);
      form.removeEventListener("focusin", handleFocusIn);
      form.removeEventListener("focusout", handleFocusOut);
      window.visualViewport?.removeEventListener(
        "resize",
        handleVisualViewportChange,
      );
      window.visualViewport?.removeEventListener(
        "scroll",
        handleVisualViewportChange,
      );
      disableWaitlistTypingViewport();
    };
  }, []);

  return formRef;
}
