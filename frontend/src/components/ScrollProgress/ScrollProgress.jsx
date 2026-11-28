import { useScrollPosition } from "../../hooks/useScrollPosition";

export default function ScrollProgress() {
  const { progress } = useScrollPosition();

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: "2px",
        zIndex: 100,
        background: "transparent",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${progress * 100}%`,
          background: "linear-gradient(90deg, #2563FF, #4385FF)",
          boxShadow: "0 0 12px rgba(67, 133, 255, 0.8)",
          transition: "width 80ms linear",
        }}
      />
    </div>
  );
}
