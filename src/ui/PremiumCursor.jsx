import { useEffect, useRef } from "react";
import "./PremiumCursor.css";

export default function PremiumCursor() {
  const rootRef = useRef(null);
  const bottleRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const bottle = bottleRef.current;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!root || !bottle || !finePointer.matches) return undefined;

    document.body.classList.add("has-premium-cursor");
    let frame = 0;
    let x = -100;
    let y = -100;
    let overScene = false;
    const draw = () => {
      frame = 0;
      bottle.style.transform = `translate3d(${x - 15}px,${y - 18}px,0)`;
    };
    const move = (event) => {
      x = event.clientX;
      y = event.clientY;
      root.style.setProperty("--cursor-x", `${x}px`);
      root.style.setProperty("--cursor-y", `${y}px`);
      const target = event.target instanceof Element ? event.target : null;
      overScene = Boolean(target?.closest("canvas"));
      root.classList.toggle("is-visible", !overScene && !document.pointerLockElement);
      if (!frame) frame = requestAnimationFrame(draw);
      const interactive = target?.closest("button,a,[role='button'],input,select,summary,[data-cursor='interactive']");
      const dragging = target?.closest("[draggable='true'],[data-cursor='drag']");
      const scene = overScene;
      root.classList.toggle("is-interactive", Boolean(interactive));
      root.classList.toggle("is-drag", Boolean(dragging));
      root.classList.toggle("is-scene", Boolean(scene && !interactive && !dragging));
      const label = target?.closest("[data-cursor-label]")?.getAttribute("data-cursor-label")
        || (dragging ? "DRAG" : scene ? "EXPLORE" : "");
      root.dataset.label = label;
    };
    const leave = () => root.classList.remove("is-visible", "is-interactive", "is-drag", "is-scene");
    const leaveWindow = (event) => { if (!event.relatedTarget) leave(); };
    const down = () => root.classList.add("is-pressed");
    const up = () => root.classList.remove("is-pressed");
    const handlePointerCapability = (event) => { if (!event.matches) leave(); };
    const handlePointerLock = () => {
      root.classList.toggle("is-visible", !document.pointerLockElement && !overScene);
      root.classList.remove("is-pressed");
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", leaveWindow);
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    document.addEventListener("pointerlockchange", handlePointerLock);
    finePointer.addEventListener?.("change", handlePointerCapability);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", leaveWindow);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.removeEventListener("pointerlockchange", handlePointerLock);
      finePointer.removeEventListener?.("change", handlePointerCapability);
      document.body.classList.remove("has-premium-cursor");
      root.classList.remove("is-visible", "is-interactive", "is-drag", "is-scene", "is-pressed");
    };
  }, []);

  return <div className="premium-cursor" ref={rootRef} aria-hidden="true" data-label="">
    <svg className="premium-cursor-bottle" ref={bottleRef} viewBox="0 0 36 44" role="presentation">
      <defs>
        <linearGradient id="cursor-glass" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#f8fff9" stopOpacity=".96"/><stop offset="1" stopColor="#a6d9cf" stopOpacity=".72"/></linearGradient>
        <linearGradient id="cursor-liquid" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#65e3ce"/><stop offset="1" stopColor="#16a891"/></linearGradient>
      </defs>
      <path d="M13 3h10v7l2 3c1.8 2.8 5 6.3 5 11v13a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V24c0-4.7 3.2-8.2 5-11l2-3z" fill="url(#cursor-glass)" stroke="#eafff9" strokeWidth="1.5"/>
      <path d="M8 27h20v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z" fill="url(#cursor-liquid)"/>
      <path d="M13 3h10v5H13z" rx="1" fill="#a54d32" stroke="#ffd3a8" strokeWidth="1"/>
      <path d="M11 18c2-2 4-2 6 0s4 2 7 0" fill="none" stroke="#fff" strokeOpacity=".78" strokeWidth="1.2"/>
      <circle cx="14" cy="31" r="1.2" fill="#eafff9"/><circle cx="21" cy="35" r=".9" fill="#eafff9"/>
    </svg>
  </div>;
}
