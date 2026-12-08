import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const clamp = THREE.MathUtils.clamp;

function emitState(active, zoomWarning = false) {
  window.dispatchEvent(new CustomEvent("chemistry-lab-inspect-state", { detail: { active, zoomWarning } }));
}

export default function ReactionInspectCamera({ active = false, pivotX = 0, pivotZ = 0 }) {
  const { camera, gl } = useThree();
  const state = useRef({ enabled: false, shift: false, dragging: false, mode: "", pointers: new Map(), theta: 0, phi: Math.PI / 2, radius: 3, targetTheta: 0, targetPhi: Math.PI / 2, targetRadius: 3, panX: 0, panY: 0, targetPanX: 0, targetPanY: 0, base: null, returning: false, zoomWarning: false, lastPinch: 0 });
  const pivotVector = useRef(new THREE.Vector3());
  const targetPosition = useRef(new THREE.Vector3());
  const lookTarget = useRef(new THREE.Vector3());
  const targetQuaternion = useRef(new THREE.Quaternion());
  const lookMatrix = useRef(new THREE.Matrix4());

  useEffect(() => {
    if (!active) {
      state.current.enabled = false;
      state.current.returning = false;
      emitState(false);
      return undefined;
    }

    const canvas = gl.domElement;
    const s = state.current;
    s.enabled = false;
    s.shift = false;
    s.dragging = false;
    s.mode = "";
    s.base = null;
    s.zoomWarning = false;
    pivotVector.current.set(pivotX, 1.8, pivotZ);

    // Capture the already framed reaction camera after Player has positioned it.
    const initFrame = requestAnimationFrame(() => {
      const offset = camera.position.clone().sub(pivotVector.current);
      s.base = { position: camera.position.clone(), quaternion: camera.quaternion.clone(), near: camera.near };
      s.radius = Math.max(0.2, offset.length());
      s.targetRadius = s.radius;
      s.theta = Math.atan2(offset.x, offset.z);
      s.phi = Math.acos(clamp(offset.y / s.radius, -1, 1));
      s.targetTheta = s.theta;
      s.targetPhi = s.phi;
      s.panX = s.panY = s.targetPanX = s.targetPanY = 0;
    });

    const setInspect = (on) => {
      if (on && !s.base) return;
      s.enabled = Boolean(on);
      s.returning = !on;
      s.zoomWarning = false;
      if (on) camera.near = 0.025;
      else if (s.base) camera.near = s.base.near;
      camera.updateProjectionMatrix();
      emitState(s.enabled, s.zoomWarning);
    };
    const customToggle = (event) => setInspect(event.detail?.active ?? !s.enabled);
    const keyDown = (event) => {
      if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
        s.shift = true;
        setInspect(true);
      } else if (event.code === "Escape") setInspect(false);
      else if (event.code === "KeyP" && s.enabled) {
        const hud = document.querySelector(".experiment-hud-overlay");
        const previousVisibility = hud?.style.visibility;
        if (hud) hud.style.visibility = "hidden";
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const link = document.createElement("a");
          link.download = "chemistry-world-reaction.png";
          link.href = gl.domElement.toDataURL("image/png");
          link.click();
          if (hud) hud.style.visibility = previousVisibility ?? "";
        }));
      }
    };
    const keyUp = (event) => {
      if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
        s.shift = false;
        if (s.mode !== "touch") setInspect(false);
      }
    };
    const pointerDown = (event) => {
      if (!s.enabled) return;
      s.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (event.button === 1) { s.mode = "pan"; s.dragging = true; event.preventDefault(); }
      else if (event.button === 0 && (s.shift || matchMedia("(pointer: coarse)").matches)) { s.mode = "orbit"; s.dragging = true; }
      if (s.pointers.size === 2) {
        const [a, b] = [...s.pointers.values()];
        s.lastPinch = Math.hypot(a.x - b.x, a.y - b.y);
        s.mode = "pinch";
        s.dragging = true;
      }
    };
    const pointerMove = (event) => {
      const last = s.pointers.get(event.pointerId);
      if (last) {
        const dx = event.clientX - last.x;
        const dy = event.clientY - last.y;
        s.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (s.mode === "pinch" && s.pointers.size >= 2) {
          const [a, b] = [...s.pointers.values()];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (s.lastPinch) s.targetRadius = clamp(s.targetRadius - (distance - s.lastPinch) * 0.012, 0.2, 4);
          s.lastPinch = distance;
          return;
        }
        if (!s.dragging) return;
        if (s.mode === "pan") {
          s.targetPanX = clamp(s.targetPanX - dx * 0.0025, -0.7, 0.7);
          s.targetPanY = clamp(s.targetPanY + dy * 0.0025, -0.55, 0.55);
        } else {
          s.targetTheta -= dx * 0.006;
          s.targetPhi = clamp(s.targetPhi + dy * 0.006, 0.16, Math.PI - 0.16);
        }
      } else if (s.enabled && s.shift) {
        s.targetTheta -= event.movementX * 0.006;
        s.targetPhi = clamp(s.targetPhi + event.movementY * 0.006, 0.16, Math.PI - 0.16);
      }
    };
    const pointerUp = (event) => {
      s.pointers.delete(event.pointerId);
      if (s.pointers.size === 0) { s.dragging = false; if (!s.shift) s.mode = ""; }
      else if (s.pointers.size < 2 && s.mode === "pinch") s.mode = "orbit";
    };
    const wheel = (event) => {
      if (!s.enabled) return;
      if (!event.getModifierState?.("CapsLock")) {
        s.zoomWarning = true;
        emitState(true, true);
        return;
      }
      s.zoomWarning = false;
      s.targetRadius = clamp(s.targetRadius + Math.sign(event.deltaY) * 0.2, 0.2, 4);
      emitState(true, false);
      event.preventDefault();
    };
    const reset = () => {
      s.targetTheta = s.theta = Math.atan2(s.base.position.x - pivotVector.current.x, s.base.position.z - pivotVector.current.z);
      const offset = s.base.position.clone().sub(pivotVector.current);
      s.targetPhi = s.phi = Math.acos(clamp(offset.y / offset.length(), -1, 1));
      s.targetRadius = s.radius = offset.length();
      s.targetPanX = s.targetPanY = s.panX = s.panY = 0;
    };
    const doubleClick = () => { if (s.enabled) reset(); };

    window.addEventListener("chemistry-lab-inspect-toggle", customToggle);
    window.addEventListener("keydown", keyDown, true);
    window.addEventListener("keyup", keyUp, true);
    canvas.addEventListener("pointerdown", pointerDown);
    window.addEventListener("pointermove", pointerMove);
    window.addEventListener("pointerup", pointerUp);
    window.addEventListener("pointercancel", pointerUp);
    canvas.addEventListener("wheel", wheel, { passive: false });
    canvas.addEventListener("dblclick", doubleClick);
    return () => {
      cancelAnimationFrame(initFrame);
      window.removeEventListener("chemistry-lab-inspect-toggle", customToggle);
      window.removeEventListener("keydown", keyDown, true);
      window.removeEventListener("keyup", keyUp, true);
      canvas.removeEventListener("pointerdown", pointerDown);
      window.removeEventListener("pointermove", pointerMove);
      window.removeEventListener("pointerup", pointerUp);
      window.removeEventListener("pointercancel", pointerUp);
      canvas.removeEventListener("wheel", wheel);
      canvas.removeEventListener("dblclick", doubleClick);
      if (s.base) {
        camera.near = s.base.near;
        camera.updateProjectionMatrix();
      }
      emitState(false);
    };
  }, [active, camera, gl, pivotX, pivotZ]);

  useFrame((_, delta) => {
    const s = state.current;
    if (!active || !s.base) return;
    const alpha = 1 - Math.exp(-Math.min(delta, 0.05) * 12);
    if (s.returning && !s.enabled) {
      camera.position.lerp(s.base.position, alpha);
      camera.quaternion.slerp(s.base.quaternion, alpha);
      if (camera.position.distanceToSquared(s.base.position) < 0.0004) {
        camera.position.copy(s.base.position);
        camera.quaternion.copy(s.base.quaternion);
        s.returning = false;
        s.targetPanX = s.targetPanY = s.panX = s.panY = 0;
      }
      return;
    }
    if (!s.enabled) return;
    s.theta = THREE.MathUtils.damp(s.theta, s.targetTheta, 10, delta);
    s.phi = THREE.MathUtils.damp(s.phi, s.targetPhi, 10, delta);
    s.radius = THREE.MathUtils.damp(s.radius, s.targetRadius, 10, delta);
    s.panX = THREE.MathUtils.damp(s.panX, s.targetPanX, 8, delta);
    s.panY = THREE.MathUtils.damp(s.panY, s.targetPanY, 8, delta);
    lookTarget.current.copy(pivotVector.current).add(new THREE.Vector3(s.panX, s.panY, 0));
    targetPosition.current.setFromSpherical(new THREE.Spherical(s.radius, s.phi, s.theta)).add(lookTarget.current);
    camera.position.lerp(targetPosition.current, alpha);
    lookMatrix.current.lookAt(targetPosition.current, lookTarget.current, camera.up);
    targetQuaternion.current.setFromRotationMatrix(lookMatrix.current);
    camera.quaternion.slerp(targetQuaternion.current, alpha);
  });
  return null;
}
