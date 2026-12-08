import { useEffect, useState } from "react";
import { Html } from "@react-three/drei";

export default function ModelLoadingScreen() {
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    const update = (event) => {
      const detail = event.detail ?? {};
      setProgress(detail.phase === "complete" ? null : detail);
    };
    window.addEventListener("chemistry-model-progress", update);
    return () => window.removeEventListener("chemistry-model-progress", update);
  }, []);

  if (!progress) return null;
  return <Html fullscreen zIndexRange={[100, 0]} style={{ pointerEvents: "none" }}>
    <div role="status" aria-live="polite" style={{
      position: "absolute", top: 18, left: "50%", transform: "translateX(-50%)",
      width: "min(360px, calc(100vw - 32px))", padding: "12px 16px", borderRadius: 12,
      background: "rgba(248, 248, 241, .96)", color: "#294a47", boxShadow: "0 8px 28px #1c333333",
      font: "600 13px system-ui, sans-serif", textAlign: "center", pointerEvents: "none",
    }}>
      <div style={{ marginBottom: 7 }}>Loading 3D model: {progress.name ?? "asset"}</div>
      <div style={{ height: 5, borderRadius: 8, background: "#d7e4df", overflow: "hidden" }}>
        <div style={{ width: `${progress.progress ?? 0}%`, height: "100%", background: "#319987", transition: "width .12s linear" }} />
      </div>
      <small style={{ display: "block", marginTop: 5, fontWeight: 500 }}>{progress.progress ?? 0}%</small>
    </div>
  </Html>;
}
