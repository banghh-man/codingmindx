"use client";

import { useEffect } from "react";

// Keep native focus and dialog restoration, but show a ring only for navigation.
export function FocusMode() {
  useEffect(() => {
    const root = document.documentElement;
    const clear = () => {
      root.dataset.focusMode = "pointer";
    };
    function keydown(event: KeyboardEvent) {
      if (
        event.key === "Escape" ||
        event.key === "PrintScreen" ||
        event.key === "Meta" ||
        event.key === "OS" ||
        event.metaKey
      ) {
        clear();
        return;
      }
      if (
        event.key === "Tab" ||
        [
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "Home",
          "End",
          "PageUp",
          "PageDown",
        ].includes(event.key)
      ) {
        root.dataset.focusMode = "keyboard";
      }
    }
    function visibility() {
      if (document.hidden) clear();
    }
    // Some Windows capture shortcuts deliver only keyup to the browser.
    function keyup(event: KeyboardEvent) {
      if (["Escape", "PrintScreen", "Meta", "OS"].includes(event.key)) clear();
    }
    document.addEventListener("keydown", keydown, true);
    document.addEventListener("keyup", keyup, true);
    document.addEventListener("pointerdown", clear, true);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", clear);
    return () => {
      document.removeEventListener("keydown", keydown, true);
      document.removeEventListener("keyup", keyup, true);
      document.removeEventListener("pointerdown", clear, true);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", clear);
    };
  }, []);
  return null;
}
