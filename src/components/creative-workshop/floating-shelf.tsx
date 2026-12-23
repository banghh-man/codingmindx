"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { ArrowLeftRight, ArrowUpDown, GripVertical, X } from "lucide-react";
import Shelf from "./shelf";

type Position = { x: number; y: number };
type Viewport = { w: number; h: number };
type Orientation = "vertical" | "horizontal";
type Size = { w: number; h: number };
type Sizes = Record<Orientation, Size>;
type ResizeStart = {
  position: Position;
  size: Size;
  pointer: Position;
  corner: "left" | "right";
};
function dimensions(
  orientation: Orientation,
  viewport: Viewport,
  sizes: Sizes,
) {
  return {
    w: Math.min(Math.max(164, sizes[orientation].w), viewport.w - 16),
    h: Math.min(
      Math.max(orientation === "vertical" ? 260 : 200, sizes[orientation].h),
      viewport.h - 24,
    ),
  };
}
function constrain(
  position: Position,
  viewport: Viewport,
  orientation: Orientation,
  sizes: Sizes,
): Position {
  const size = dimensions(orientation, viewport, sizes);
  return {
    x: Math.max(8, Math.min(viewport.w - size.w - 8, position.x)),
    y: Math.max(8, Math.min(viewport.h - size.h - 8, position.y)),
  };
}

export default function FloatingShelf({
  id,
  panelRef,
  initialPosition,
  initialOrientation,
  onPositionChange,
  onOrientationChange,
  initialSizes,
  onSizesChange,
  add,
  place,
  close,
  children,
}: {
  id: string;
  panelRef: RefObject<HTMLDivElement | null>;
  initialPosition: Position | null;
  initialOrientation: Orientation;
  onPositionChange: (position: Position) => void;
  onOrientationChange: (orientation: Orientation) => void;
  initialSizes: Sizes;
  onSizesChange: (sizes: Sizes) => void;
  add: (kind: number) => void;
  place: (kind: number, x: number, y: number) => void;
  close: () => void;
  children: ReactNode;
}) {
  const [viewport, setViewport] = useState(() => ({
    w: innerWidth,
    h: innerHeight,
  }));
  const [orientation, setOrientation] = useState(initialOrientation);
  const [sizes, setSizes] = useState(initialSizes);
  const [position, setPosition] = useState(() =>
    constrain(
      initialPosition ?? {
        x: innerWidth - dimensions(orientation, viewport, sizes).w - 16,
        y: 180,
      },
      viewport,
      orientation,
      sizes,
    ),
  );
  const drag = useRef<Position | null>(null);
  const [dragging, setDragging] = useState(false);
  const resizing = useRef<ResizeStart | null>(null);
  const [isResizing, setIsResizing] = useState(false);
  function move(next: Position) {
    const bounded = constrain(next, viewport, orientation, sizes);
    setPosition(bounded);
    onPositionChange(bounded);
  }
  function changeOrientation(next: Orientation) {
    setOrientation(next);
    onOrientationChange(next);
    const bounded = constrain(position, viewport, next, sizes);
    setPosition(bounded);
    onPositionChange(bounded);
  }
  useEffect(() => {
    function resize() {
      const next = { w: innerWidth, h: innerHeight };
      setViewport(next);
      setPosition((previous) => {
        const bounded = constrain(previous, next, orientation, sizes);
        return bounded;
      });
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [orientation, sizes]);
  const size = dimensions(orientation, viewport, sizes);
  function resizePanel(start: ResizeStart, dx: number, dy: number) {
    const right = start.position.x + start.size.w;
    const maxWidth =
      start.corner === "left" ? right - 8 : viewport.w - start.position.x - 8;
    const maxHeight = viewport.h - start.position.y - 8;
    const w = Math.max(
      Math.min(164, maxWidth),
      Math.min(maxWidth, start.size.w + (start.corner === "left" ? -dx : dx)),
    );
    const h = Math.max(
      Math.min(orientation === "vertical" ? 260 : 200, maxHeight),
      Math.min(maxHeight, start.size.h + dy),
    );
    const nextSizes = { ...sizes, [orientation]: { w, h } };
    const nextPosition = {
      ...start.position,
      x: start.corner === "left" ? right - w : start.position.x,
    };
    setSizes(nextSizes);
    onSizesChange(nextSizes);
    setPosition(nextPosition);
    onPositionChange(nextPosition);
  }
  return createPortal(
    <div
      id={id}
      ref={panelRef}
      className="floating-part-shelf"
      role="region"
      aria-label="Kho linh kiện"
      data-orientation={orientation}
      data-dragging={dragging || undefined}
      data-resizing={isResizing || undefined}
      style={{
        left: position.x,
        top: position.y,
        width: size.w,
        height: size.h,
      }}
    >
      <header className="floating-shelf-header">
        <div
          className="floating-shelf-handle"
          role="button"
          tabIndex={0}
          aria-label="Di chuyển kệ linh kiện"
          title="Kéo để di chuyển kệ. Dùng phím mũi tên để điều chỉnh."
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            drag.current = {
              x: event.clientX - position.x,
              y: event.clientY - position.y,
            };
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragging(true);
            event.preventDefault();
          }}
          onPointerMove={(event) => {
            if (
              !drag.current ||
              !event.currentTarget.hasPointerCapture(event.pointerId)
            )
              return;
            move({
              x: event.clientX - drag.current.x,
              y: event.clientY - drag.current.y,
            });
          }}
          onPointerUp={(event) => {
            drag.current = null;
            setDragging(false);
            if (event.currentTarget.hasPointerCapture(event.pointerId))
              event.currentTarget.releasePointerCapture(event.pointerId);
          }}
          onLostPointerCapture={() => {
            drag.current = null;
            setDragging(false);
          }}
          onKeyDown={(event) => {
            const distance = event.shiftKey ? 40 : 10;
            if (event.key === "ArrowLeft")
              move({ ...position, x: position.x - distance });
            else if (event.key === "ArrowRight")
              move({ ...position, x: position.x + distance });
            else if (event.key === "ArrowUp")
              move({ ...position, y: position.y - distance });
            else if (event.key === "ArrowDown")
              move({ ...position, y: position.y + distance });
            else if (event.key === "Home")
              move({ x: viewport.w - size.w - 16, y: 180 });
            else return;
            event.preventDefault();
          }}
        >
          <GripVertical aria-hidden="true" />
          <strong>Kệ linh kiện</strong>
        </div>
        <button
          type="button"
          aria-label="Đóng kệ linh kiện"
          title="Đóng kệ linh kiện"
          onClick={close}
        >
          <X aria-hidden="true" />
        </button>
      </header>
      <div
        className="floating-shelf-layout"
        role="group"
        aria-label="Hướng kệ linh kiện"
      >
        <button
          type="button"
          aria-pressed={orientation === "vertical"}
          onClick={() => changeOrientation("vertical")}
        >
          <ArrowUpDown aria-hidden="true" />
          Dọc
        </button>
        <button
          type="button"
          aria-pressed={orientation === "horizontal"}
          onClick={() => changeOrientation("horizontal")}
        >
          <ArrowLeftRight aria-hidden="true" />
          Ngang
        </button>
      </div>
      <p className="floating-shelf-hint">Kéo linh kiện vào bàn 3D</p>
      <Shelf
        key={orientation}
        flat
        vertical={orientation === "vertical"}
        hideHeading
        add={add}
        place={place}
      />
      <div className="floating-shelf-options">{children}</div>
      {(["left", "right"] as const).map((corner) => (
        <button
          key={corner}
          type="button"
          className={`floating-shelf-resize floating-shelf-resize-${corner}`}
          aria-label={
            corner === "left"
              ? "Đổi kích thước kệ từ góc trái"
              : "Đổi kích thước kệ từ góc phải"
          }
          title="Kéo để chỉnh rộng/cao. Dùng phím mũi tên để điều chỉnh."
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            resizing.current = {
              position,
              size,
              corner,
              pointer: { x: event.clientX, y: event.clientY },
            };
            event.currentTarget.setPointerCapture(event.pointerId);
            setIsResizing(true);
            event.preventDefault();
          }}
          onPointerMove={(event) => {
            const start = resizing.current;
            if (
              !start ||
              !event.currentTarget.hasPointerCapture(event.pointerId)
            )
              return;
            resizePanel(
              start,
              event.clientX - start.pointer.x,
              event.clientY - start.pointer.y,
            );
          }}
          onPointerUp={(event) => {
            resizing.current = null;
            setIsResizing(false);
            if (event.currentTarget.hasPointerCapture(event.pointerId))
              event.currentTarget.releasePointerCapture(event.pointerId);
          }}
          onLostPointerCapture={() => {
            resizing.current = null;
            setIsResizing(false);
          }}
          onKeyDown={(event) => {
            const delta = event.shiftKey ? 40 : 10;
            let dx = 0,
              dy = 0;
            if (event.key === "ArrowLeft") dx = -delta;
            else if (event.key === "ArrowRight") dx = delta;
            else if (event.key === "ArrowUp") dy = -delta;
            else if (event.key === "ArrowDown") dy = delta;
            else return;
            event.preventDefault();
            resizePanel(
              { position, size, corner, pointer: { x: 0, y: 0 } },
              dx,
              dy,
            );
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M3 13 13 3M8 13l5-5" />
          </svg>
        </button>
      ))}
    </div>,
    document.body,
  );
}
