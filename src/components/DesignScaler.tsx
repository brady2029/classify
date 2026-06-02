"use client";

import {
  RESTORE_VIEWPORT_EVENT,
  applyDesktopViewport,
  applyMobileFitViewport,
  isWaitlistTyping,
  isUserZoomed,
  reconcileViewportAfterZoom,
} from "@/lib/mobileWaitlistViewport";
import {
  useLayoutEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

const DESIGN_WIDTH = 1440;
const DESIGN_HEIGHT = 3064;

type DesignScalerProps = {
  children: ReactNode;
  width?: number;
  height?: number;
};

type LayoutMode = "pending" | "desktop" | "mobile-fit";

function ensureViewportMeta() {
  let meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');

  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "viewport";
    document.head.appendChild(meta);
  }

  return meta;
}

function setViewportFitAttribute(enabled: boolean) {
  if (enabled) {
    document.documentElement.dataset.viewportFit = "true";
  } else {
    delete document.documentElement.dataset.viewportFit;
  }
}

export function DesignScaler({
  children,
  width = DESIGN_WIDTH,
  height = DESIGN_HEIGHT,
}: DesignScalerProps) {
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("pending");

  useLayoutEffect(() => {
    ensureViewportMeta();

    let orientationTimer = 0;
    let zoomReconcileTimer = 0;

    const applyLayout = (options: { force?: boolean } = {}) => {
      if (isWaitlistTyping()) return;

      const viewportWidth = window.innerWidth;
      const isDesktop = viewportWidth >= width;

      if (isDesktop) {
        applyDesktopViewport();
        setViewportFitAttribute(false);
        setLayoutMode("desktop");
        return;
      }

      applyMobileFitViewport(width, options);
      setViewportFitAttribute(true);
      setLayoutMode("mobile-fit");
    };

    const mq = window.matchMedia(`(min-width: ${width}px)`);
    const handleMediaChange = () => applyLayout({ force: true });

    const handleOrientationChange = () => {
      window.clearTimeout(orientationTimer);
      orientationTimer = window.setTimeout(() => applyLayout({ force: true }), 300);
    };

    const handlePageshow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        applyLayout({ force: true });
      }
    };

    const handleRestoreViewport = () => {
      if (!isWaitlistTyping()) {
        applyLayout();
      }
    };

    const scheduleZoomReconcile = () => {
      window.clearTimeout(zoomReconcileTimer);
      zoomReconcileTimer = window.setTimeout(() => {
        if (!isUserZoomed()) {
          reconcileViewportAfterZoom();
        }
      }, 120);
    };

    applyLayout({ force: true });

    mq.addEventListener("change", handleMediaChange);
    window.addEventListener("orientationchange", handleOrientationChange);
    window.addEventListener("pageshow", handlePageshow);
    window.addEventListener(RESTORE_VIEWPORT_EVENT, handleRestoreViewport);
    window.visualViewport?.addEventListener("resize", scheduleZoomReconcile);
    window.visualViewport?.addEventListener("scroll", scheduleZoomReconcile);

    return () => {
      window.clearTimeout(orientationTimer);
      window.clearTimeout(zoomReconcileTimer);
      mq.removeEventListener("change", handleMediaChange);
      window.removeEventListener("orientationchange", handleOrientationChange);
      window.removeEventListener("pageshow", handlePageshow);
      window.removeEventListener(RESTORE_VIEWPORT_EVENT, handleRestoreViewport);
      window.visualViewport?.removeEventListener("resize", scheduleZoomReconcile);
      window.visualViewport?.removeEventListener("scroll", scheduleZoomReconcile);
      setViewportFitAttribute(false);
    };
  }, [width]);

  const canvasStyle: CSSProperties = {
    width,
    height,
  };

  if (layoutMode === "mobile-fit") {
    return (
      <div className="design-canvas mx-auto shrink-0" style={canvasStyle}>
        {children}
      </div>
    );
  }

  if (layoutMode === "desktop") {
    return (
      <div className="design-canvas mx-auto shrink-0" style={canvasStyle}>
        {children}
      </div>
    );
  }

  return (
    <div
      className="design-canvas mx-auto shrink-0"
      style={{
        width,
        height,
      }}
    >
      {children}
    </div>
  );
}
