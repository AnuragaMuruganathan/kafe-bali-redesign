"use client";
import { useEffect } from "react";

/** Loads the scroll and heading motion once the page is idle, so it never delays the first screen. */
export default function Motion() {
  useEffect(() => {
    let dead = false;
    let stop: (() => void) | undefined;
    const start = () =>
      import("@/lib/motion").then(({ startMotion }) => {
        if (!dead) stop = startMotion();
      });
    const idle = "requestIdleCallback" in window;
    const id = idle ? requestIdleCallback(start, { timeout: 1500 }) : window.setTimeout(start, 400);
    return () => {
      dead = true;
      if (idle) cancelIdleCallback(id);
      else clearTimeout(id);
      stop?.();
    };
  }, []);
  return null;
}
