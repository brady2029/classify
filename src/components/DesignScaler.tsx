"use client";

import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";

const DESIGN_WIDTH = 1440;
const DESIGN_HEIGHT = 3160;

type DesignScalerProps = {
  children: ReactNode;
  width?: number;
  height?: number;
};

export function DesignScaler({
  children,
  width = DESIGN_WIDTH,
  height = DESIGN_HEIGHT,
}: DesignScalerProps) {
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const viewportWidth = window.innerWidth;
    setScale(viewportWidth < width ? viewportWidth / width : 1);
  }, [width]);

  useEffect(() => {
    let frame = 0;

    const updateScale = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const viewportWidth = window.innerWidth;
        setScale(viewportWidth < width ? viewportWidth / width : 1);
      });
    };

    window.addEventListener("resize", updateScale, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateScale);
    };
  }, [width]);

  return (
    <div
      className="mx-auto shrink-0"
      style={{
        width: width * scale,
        height: height * scale,
      }}
    >
      <div
        className="origin-top-left"
        style={{
          width,
          height,
          transform: `scale(${scale})`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
