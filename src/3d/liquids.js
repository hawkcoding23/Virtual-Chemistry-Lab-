import * as THREE from "three";

export function volumeToFill(volumeMl, maxVolumeMl, shape = "cylinder") {
  if (!Number.isFinite(volumeMl) || !Number.isFinite(maxVolumeMl) || maxVolumeMl <= 0) return 0;
  const target = THREE.MathUtils.clamp(volumeMl / maxVolumeMl, 0, 1);
  if (shape === "cylinder" || shape === "spherical") return target;
  // Match the volume of the flask's widening lower cone using its frustum curve.
  const radiusAt = (height) => 0.12 + height * 0.38;
  const volumeAt = (height) => {
    const lower = radiusAt(0);
    const upper = radiusAt(height);
    return height * (lower * lower + lower * upper + upper * upper);
  };
  const fullVolume = volumeAt(1);
  let low = 0;
  let high = 1;
  for (let step = 0; step < 24; step += 1) {
    const middle = (low + high) / 2;
    if (volumeAt(middle) / fullVolume < target) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

export function mixLiquidColorsLinear(layers = []) {
  const total = layers.reduce((sum, layer) => sum + Math.max(0, Number(layer.volumeMl) || 0), 0);
  if (!total) return "#dbeff2";
  const blended = new THREE.Color(0, 0, 0);
  for (const layer of layers) {
    const volume = Math.max(0, Number(layer.volumeMl) || 0);
    if (!volume) continue;
    blended.add(new THREE.Color(layer.color ?? "#dbeff2").multiplyScalar(volume / total));
  }
  return `#${blended.getHexString(THREE.SRGBColorSpace)}`;
}

export function orderImmiscibleLayers(layers = []) {
  return [...layers].sort((a, b) => (Number(b.density) || 0) - (Number(a.density) || 0));
}
