import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { getQualityTier } from "./renderer";

const LOW_FPS_MS = 3000;
const HIGH_FPS_MS = 4000;

export default function QualityRenderer({ quality = "medium" }) {
  const { gl, scene, setDpr } = useThree();
  const tier = getQualityTier(quality);
  const adaptive = useRef({ elapsed: 0, low: 0, high: 0, scale: 1, samples: 0, suggested: false });

  useEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = quality === "high" ? 0.4 : 0.3;
    generator.dispose();
    room.dispose();
    return () => {
      if (scene.environment === target.texture) scene.environment = null;
      target.dispose();
    };
  }, [gl, scene, quality]);

  useEffect(() => {
    gl.shadowMap.enabled = tier.shadows;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    // The room is mostly static; refresh the 1024/2048 shadow map on quality
    // changes instead of redrawing it every frame on mid-range GPUs.
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    adaptive.current = { elapsed: 0, low: 0, high: 0, scale: 1, samples: 0, suggested: false };
    setDpr(Math.min(window.devicePixelRatio || 1, tier.pixelRatio));
  }, [gl, quality, setDpr, tier]);

  useFrame((_, delta) => {
    const state = adaptive.current;
    state.elapsed += delta;
    state.samples += 1;
    if (state.elapsed < 0.5) return;
    const fps = state.samples / state.elapsed;
    if (fps < 45) {
      state.low += state.elapsed;
      state.high = 0;
    } else if (fps > 55) {
      state.high += state.elapsed;
      state.low = 0;
    } else {
      state.low = 0;
      state.high = 0;
    }
    if (quality !== "low" && fps < 40 && state.low >= LOW_FPS_MS / 1000 && !state.suggested) {
      state.suggested = true;
      window.dispatchEvent(new CustomEvent("chemistry-suggest-low-graphics"));
    }
    if (tier.adaptive && state.low >= LOW_FPS_MS / 1000 && state.scale > 0.65) {
      state.scale = Math.max(0.65, state.scale - 0.15);
      setDpr(Math.min(window.devicePixelRatio || 1, tier.pixelRatio * state.scale));
      state.low = 0;
    } else if (tier.adaptive && state.high >= HIGH_FPS_MS / 1000 && state.scale < 1) {
      state.scale = Math.min(1, state.scale + 0.1);
      setDpr(Math.min(window.devicePixelRatio || 1, tier.pixelRatio * state.scale));
      state.high = 0;
    }
    state.elapsed = 0;
    state.samples = 0;
  });
  return null;
}
