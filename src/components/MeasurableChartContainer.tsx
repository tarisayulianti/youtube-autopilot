/**
 * @file MeasurableChartContainer.tsx
 * @description Layout guard wrapper for Recharts components.
 * Prevents Recharts from rendering during unmeasured or zero-dimension DOM states,
 * eliminating "width(-1) and height(-1) of chart should be greater than 0" warnings.
 */

import React, { useState, useRef, useLayoutEffect, ReactNode } from "react";

interface MeasuredDimensions {
  width: number;
  height: number;
}

interface MeasurableChartContainerProps {
  height?: number | string;
  minHeight?: number;
  className?: string;
  children: ReactNode | ((dimensions: MeasuredDimensions) => ReactNode);
}

export const MeasurableChartContainer: React.FC<MeasurableChartContainerProps> = ({
  height = 250,
  minHeight = 180,
  className = "w-full",
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState<MeasuredDimensions | null>(null);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let animationFrameId: number;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const width = Math.floor(rect.width || el.clientWidth);
      const height = Math.floor(rect.height || el.clientHeight);

      if (width > 0 && height > 0) {
        setDimensions((prev) => {
          if (prev && prev.width === width && prev.height === height) {
            return prev;
          }
          return { width, height };
        });
      }
    };

    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      animationFrameId = requestAnimationFrame(measure);
    });

    observer.observe(el);
    measure();

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      observer.disconnect();
    };
  }, []);

  const containerStyle: React.CSSProperties = {
    position: "relative",
    width: "100%",
    height: typeof height === "number" ? `${height}px` : height,
    minHeight: `${minHeight}px`,
  };

  return (
    <div ref={containerRef} className={className} style={containerStyle}>
      {dimensions && dimensions.width > 0 && dimensions.height > 0 ? (
        typeof children === "function" ? (
          children(dimensions)
        ) : React.isValidElement(children) ? (
          React.cloneElement(children as React.ReactElement<any>, {
            width: dimensions.width,
            height: dimensions.height,
          })
        ) : (
          children
        )
      ) : null}
    </div>
  );
};

export default MeasurableChartContainer;
