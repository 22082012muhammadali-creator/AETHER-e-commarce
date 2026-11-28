import { useEffect, useState } from "react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useReducedMotion } from "../../hooks/useReducedMotion";

export default function CustomCursor() {
  const isDesktopPointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const prefersReduced = useReducedMotion();
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);

  useEffect(() => {
    if (!isDesktopPointer || prefersReduced) return;

    const onMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target;
      const interactive = target?.closest(
        "a, button, input, select, textarea, [role='button']"
      );
      setIsHoveringInteractive(Boolean(interactive));
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [isDesktopPointer, prefersReduced]);

  if (!isDesktopPointer || prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: isHoveringInteractive ? "36px" : "22px",
        height: isHoveringInteractive ? "36px" : "22px",
        borderRadius: "50%",
        border: `1px solid ${
          isHoveringInteractive
            ? "rgba(67, 133, 255, 0.85)"
            : "rgba(156, 168, 188, 0.38)"
        }`,
        backgroundColor: isHoveringInteractive
          ? "rgba(37, 99, 255, 0.08)"
          : "transparent",
        transform: `translate3d(${pos.x - (isHoveringInteractive ? 18 : 11)}px, ${
          pos.y - (isHoveringInteractive ? 18 : 11)
        }px, 0)`,
        transition:
          "width 180ms ease, height 180ms ease, border-color 180ms ease, transform 45ms linear",
        pointerEvents: "none",
        zIndex: 120,
      }}
    />
  );
}
