"use client";

import { useLayoutEffect, useRef } from "react";
import {
  disableWaitlistTypingViewport,
  enableWaitlistTypingViewport,
  isMobileFitLayout,
  isUserZoomed,
  isWaitlistField,
  scrollFieldIntoView,
} from "@/lib/mobileWaitlistViewport";

/**
 * On mobile scaled layout, swap to a device-width viewport while the waitlist
 * is focused so fields are tappable. Restores the exact prior viewport on blur.
 */
export function useMobileWaitlistForm() {
  const formRef = useRef<HTMLFormElement>(null);

  useLayoutEffect(() => {
    const form = formRef.current;
    if (!form) return;

    let scrollRaf = 0;
    let keyboardScrollTimer = 0;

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

      window.clearTimeout(keyboardScrollTimer);
      keyboardScrollTimer = window.setTimeout(() => {
        if (form.contains(document.activeElement)) {
          scheduleScrollIntoView(document.activeElement as HTMLElement);
        }
      }, 350);
    };

    const handleFocusOut = () => {
      window.clearTimeout(keyboardScrollTimer);
      requestAnimationFrame(() => {
        const active = document.activeElement;
        if (form.contains(active)) return;
        if (!isMobileFitLayout()) return;
        disableWaitlistTypingViewport();
      });
    };

    const handleVisualViewportChange = () => {
      if (isUserZoomed()) return;

      const active = document.activeElement;
      if (!isWaitlistField(active) || !form.contains(active)) return;
      if (!isMobileFitLayout()) return;

      scheduleScrollIntoView(active);
    };

    form.addEventListener("focusin", handleFocusIn);
    form.addEventListener("focusout", handleFocusOut);
    window.visualViewport?.addEventListener("resize", handleVisualViewportChange);

    return () => {
      cancelAnimationFrame(scrollRaf);
      window.clearTimeout(keyboardScrollTimer);
      form.removeEventListener("focusin", handleFocusIn);
      form.removeEventListener("focusout", handleFocusOut);
      window.visualViewport?.removeEventListener(
        "resize",
        handleVisualViewportChange,
      );
      disableWaitlistTypingViewport();
    };
  }, []);

  return formRef;
}
