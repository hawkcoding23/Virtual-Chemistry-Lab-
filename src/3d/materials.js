import * as THREE from "three";

export const LAB_MATERIALS = Object.freeze({
  glass: Object.freeze({ color: "#e8ffff", roughness: 0.08, metalness: 0, transmission: 0.72, thickness: 0.08, ior: 1.5, transparent: true }),
  stainlessSteel: Object.freeze({ color: "#b8c4c5", roughness: 0.28, metalness: 0.82 }),
  epoxyBench: Object.freeze({ color: "#394744", roughness: 0.34, metalness: 0.08 }),
  tile: Object.freeze({ color: "#e6e9e2", roughness: 0.58, metalness: 0 }),
});

export function configureColorTexture(texture) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, 16);
  return texture;
}
