import * as THREE from "three";

export const QUALITY_TIERS = Object.freeze({
  low: { pixelRatio: 1, shadowMap: 512, shadows: false, adaptive: true },
  medium: { pixelRatio: 1.5, shadowMap: 1024, shadows: true, adaptive: true },
  high: { pixelRatio: 2, shadowMap: 2048, shadows: true, adaptive: true },
});

export function configureRenderer(renderer) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
}

export function getQualityTier(quality = "medium") {
  return QUALITY_TIERS[quality] ?? QUALITY_TIERS.medium;
}
