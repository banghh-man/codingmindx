"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

export default function PageTransition() {
  const pathname = usePathname();
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Keep the course shell and fixed controls stationary during lesson changes.
    const surface =
      document.querySelector<HTMLElement>(".learning-shell .lab > main") ??
      document.body;
    const animation = surface.animate([{ opacity: 0.28 }, { opacity: 1 }], {
      duration: 300,
      easing: "ease-out",
    });
    return () => animation.cancel();
  }, [pathname]);
  return null;
}
