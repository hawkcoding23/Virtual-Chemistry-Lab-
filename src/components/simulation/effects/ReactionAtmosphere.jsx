import { memo, useMemo } from "react";
import * as THREE from "three";

function ReactionAtmosphere({ progress = 0, thermal, quality = "medium" }) {
  const active = THREE.MathUtils.smoothstep(progress, 0.18, 0.34);
  const fade = 1 - THREE.MathUtils.smoothstep(progress, 0.84, 1);
  const intensity = active * fade;
  const segments = quality === "low" ? 24 : 40;
  const frostColor = useMemo(() => new THREE.Color("#8edcf4"), []);
  if (!thermal?.glow && !thermal?.frost) return null;
  return <group>
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1 + intensity * 0.18, 1 + intensity * 0.18, 1]}>
      <circleGeometry args={[0.72, segments]} />
      <meshBasicMaterial color={thermal.frost ? frostColor : thermal.color} transparent opacity={intensity * (thermal.frost ? 0.12 : 0.09)} depthWrite={false} />
    </mesh>
    {thermal.glow && <pointLight position={[0, 0.32, 0]} color={thermal.color} intensity={intensity * 0.9} distance={2.4} decay={2} />}
    {thermal.frost && <pointLight position={[0, 0.3, 0]} color="#8edcf4" intensity={intensity * 0.32} distance={2} decay={2} />}
  </group>;
}

export default memo(ReactionAtmosphere);
