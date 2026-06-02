"use client";

import {
  RESTORE_VIEWPORT_EVENT,
  isWaitlistTyping,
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
    const meta = ensureViewportMeta();

    const applyLayout = () => {
      if (isWaitlistTyping()) return;

      const viewportWidth = window.innerWidth;

      if (viewportWidth >= width) {
        meta.content =
          "width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover";
        setViewportFitAttribute(false);
        setLayoutMode("desktop");
        return;
      }

      const initialScale = Number((viewportWidth / width).toFixed(4));
      const minScale = Math.max(0.15, Number((initialScale * 0.5).toFixed(4)));

      meta.content = [
        `width=${width}`,
        `initial-scale=${initialScale}`,
        `minimum-scale=${minScale}`,
        "maximum-scale=5",
        "user-scalable=yes",
        "viewport-fit=cover",
      ].join(", ");

      setViewportFitAttribute(true);
      setLayoutMode("mobile-fit");
    };

    applyLayout();

    const handleRestoreViewport = () => applyLayout();

    window.addEventListener("resize", applyLayout, { passive: true });
    window.addEventListener("orientationchange", applyLayout, {
      passive: true,
    });
    window.addEventListener(RESTORE_VIEWPORT_EVENT, handleRestoreViewport);

    return () => {
      window.removeEventListener("resize", applyLayout);
      window.removeEventListener("orientationchange", applyLayout);
      window.removeEventListener(
        RESTORE_VIEWPORT_EVENT,
        handleRestoreViewport,
      );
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
