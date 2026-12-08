import { memo, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const DEFAULT_START = [0.18, 1.02, 0];
const DEFAULT_END = [0.06, 0.61, 0];

function PourStream({ start = DEFAULT_START, end = DEFAULT_END, color = "#8dd8e9", flow = 1 }) {
  const droplets = useRef([]);
  const curve = useMemo(() => {
    const from = new THREE.Vector3(...start);
    const to = new THREE.Vector3(...end);
    const mid = from.clone().lerp(to, 0.52).add(new THREE.Vector3(0.035, -0.015, 0));
    return new THREE.CatmullRomCurve3([from, mid, to]);
  }, [start, end]);
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 18, 0.018, 7, false), [curve]);

  useFrame((state) => {
    const t = state.clock.elapsedTime * (2.6 + flow * 3.5);
    droplets.current.forEach((drop, index) => {
      if (!drop) return;
      const progress = (t * 0.7 + index / 3) % 1;
      drop.position.copy(curve.getPoint(progress));
      drop.scale.setScalar((0.5 + 0.5 * Math.sin(progress * Math.PI)) * (0.7 + flow * 0.6));
    });
  });

  return <group>
    <mesh geometry={tube}>
      <meshPhysicalMaterial color={color} transparent opacity={0.55 + flow * 0.3} roughness={0.08} transmission={0.25} ior={1.33} depthWrite={false} />
    </mesh>
    {Array.from({ length: 3 }, (_, index) => <mesh key={index} ref={(node) => { droplets.current[index] = node; }}>
      <sphereGeometry args={[0.024, 10, 8]} />
      <meshStandardMaterial color={color} roughness={0.1} />
    </mesh>)}
  </group>;
}

export default memo(PourStream);
