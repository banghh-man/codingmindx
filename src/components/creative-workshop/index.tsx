"use client";
import type { Kit } from "../microbit/homework";
import type { CircuitAlertBridge } from "./circuit-warnings";

import Traffic from "./traffic";
import { useEffect, useRef, useState, type CSSProperties } from "react";

export default function CreativeWorkshop({
  sessionId,
  onSession,
  embedded = false,
  activityId,
  homework,
  onCircuitAlert,
}: {
  sessionId: string;
  onSession: (id: string) => void;
  embedded?: boolean;
  activityId?: string;
  homework?: { task: number; kit?: Kit };
  onCircuitAlert?: (bridge: CircuitAlertBridge) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const nativeFullscreen = useRef(false);
  const scrollPosition = useRef({ x: 0, y: 0 });
  const [fullscreen, setFullscreen] = useState(false);
  const [zoom, setZoom] = useState(0.8);
  function toggleFullscreen() {
    if (fullscreen) {
      setFullscreen(false);
      return;
    }
    scrollPosition.current = { x: scrollX, y: scrollY };
    let scale = 1;
    for (
      let node: HTMLElement | null = host.current;
      node;
      node = node.parentElement
    ) {
      scale *= Number.parseFloat(getComputedStyle(node).zoom) || 1;
    }
    setZoom(scale);
    setFullscreen(true);
    // Fullscreen the document so Blockly widgets and the floating palette stay
    // in the same top layer; the workshop itself covers the viewport below.
    if (!document.fullscreenElement && document.fullscreenEnabled) {
      nativeFullscreen.current = true;
      void document.documentElement.requestFullscreen().catch(() => {
        nativeFullscreen.current = false;
      });
    }
  }
  useEffect(() => {
    if (!fullscreen) return;
    const htmlOverflow = document.documentElement.style.overflow;
    const bodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    const inertElements: { element: HTMLElement; previous: boolean }[] = [];
    let branch: HTMLElement | null = host.current;
    while (branch?.parentElement) {
      const parent: HTMLElement = branch.parentElement;
      for (const sibling of parent.children) {
        if (
          !(sibling instanceof HTMLElement) ||
          sibling === branch ||
          sibling.matches(
            ".homework-coach, .homework-drawer, .floating-part-shelf, .creative-workshop-ghost, .blocklyWidgetDiv, .blocklyDropDownDiv, .blocklyTooltipDiv, script, style",
          )
        )
          continue;
        inertElements.push({ element: sibling, previous: sibling.inert });
        sibling.inert = true;
      }
      if (parent === document.body) break;
      branch = parent;
    }
    function changed() {
      if (
        nativeFullscreen.current &&
        document.fullscreenElement !== document.documentElement
      ) {
        nativeFullscreen.current = false;
        setFullscreen(false);
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented)
        setFullscreen(false);
    }
    document.addEventListener("fullscreenchange", changed);
    document.addEventListener("keydown", escape);
    return () => {
      document.documentElement.style.overflow = htmlOverflow;
      document.body.style.overflow = bodyOverflow;
      inertElements.forEach(({ element, previous }) => {
        element.inert = previous;
      });
      document.removeEventListener("fullscreenchange", changed);
      document.removeEventListener("keydown", escape);
      const restoreScroll = () =>
        requestAnimationFrame(() =>
          window.scrollTo(scrollPosition.current.x, scrollPosition.current.y),
        );
      if (
        nativeFullscreen.current &&
        document.fullscreenElement === document.documentElement
      ) {
        nativeFullscreen.current = false;
        void document
          .exitFullscreen()
          .catch(() => {})
          .finally(restoreScroll);
      } else restoreScroll();
    };
  }, [fullscreen]);
  return (
    <div
      id="creative-workshop"
      ref={host}
      data-embedded={embedded || undefined}
      data-fullscreen={fullscreen || undefined}
      style={{ "--workshop-zoom": zoom } as CSSProperties}
    >
      <Traffic
        sessionId={sessionId}
        onSession={onSession}
        embedded={embedded}
        activityId={activityId}
        homework={homework}
        fullscreen={fullscreen}
        onFullscreen={embedded ? toggleFullscreen : undefined}
        onCircuitAlert={onCircuitAlert}
      />
    </div>
  );
}
