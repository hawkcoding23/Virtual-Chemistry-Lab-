import * as THREE from "three";

const safeColor = (value, fallback) => {
  try { return new THREE.Color(value).getStyle(THREE.SRGBColorSpace); }
  catch { return fallback; }
};

/** Derive presentation settings from the existing reaction record and engine config. */
export function resolveReactionVisuals(reaction, config) {
  const observations = reaction?.observations ?? {};
  const gameEffect = reaction?.gameEffect ?? {};
  const gas = Boolean(config?.gas?.hasGas || observations.gas || gameEffect.bubbles);
  const precipitate = Boolean(config?.precipitate?.hasPrecipitate || observations.precipitate || gameEffect.precipitate);
  const light = Boolean(observations.lightProduced || gameEffect.light || gameEffect.glow);
  const exothermic = config?.isExothermic || config?.requiresHeating || light || gameEffect.heat;
  const endothermic = config?.isEndothermic;
  const defaultDuration = exothermic || light ? 2.2 : 1.4;

  return {
    colors: {
      from: safeColor(gameEffect.initialColor ?? config?.startColor, "#70b8c4"),
      to: safeColor(gameEffect.finalColor ?? config?.finalColor, "#48a39a"),
      duration: THREE.MathUtils.clamp(Number(gameEffect.colorChangeDuration) || defaultDuration, 0.5, 3),
    },
    gas: { enabled: gas, color: config?.gas?.color ?? "#d9f3f5", density: config?.gas?.density ?? "moderate" },
    precipitate: { enabled: precipitate, color: config?.precipitate?.color ?? "#eef2f3" },
    thermal: { glow: Boolean(exothermic || light), frost: Boolean(endothermic && !exothermic), color: gameEffect.glowColor ?? "#ff9b54" },
    sound: {
      gas,
      heat: Boolean(exothermic || endothermic),
      light,
      precipitate,
      duration: THREE.MathUtils.clamp(Number(gameEffect.soundDuration) || 3.2, 0.5, 6),
    },
    safetyNote: reaction?.hazardWarning ?? gameEffect.safetyNote ?? "For learning only. Follow your teacher’s safety guidance.",
  };
}

export function mixReactionColor(visuals, progress) {
  const amount = THREE.MathUtils.smoothstep(progress, 0.16, 0.16 + visuals.colors.duration / 17);
  return new THREE.Color(visuals.colors.from).lerp(new THREE.Color(visuals.colors.to), amount);
}
