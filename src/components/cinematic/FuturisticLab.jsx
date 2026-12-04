import { useRef } from 'react';
import { Sparkles } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';

function Flask({ position, tint, scale = 1 }) {
  const liquid = useRef();
  useFrame(({ clock }) => {
    if (liquid.current) liquid.current.position.y = -0.49 + Math.sin(clock.getElapsedTime() * 1.5 + position[0]) * 0.018;
  });
  return <group position={position} scale={scale}>
    <mesh position={[0, -0.18, 0]}>
      <cylinderGeometry args={[0.12, 0.12, 0.43, 32, 1, true]} />
      <meshPhysicalMaterial color="#e1fff9" transparent opacity={0.3} roughness={0.1} transmission={0.83} thickness={0.2} />
    </mesh>
    <mesh position={[0, -0.58, 0]}>
      <latheGeometry args={[[[0.09,0],[0.28,0.04],[0.48,0.2],[0.48,0.55],[0.42,0.62],[0.11,0.62]].map(([x,y]) => ({x,y}))]} />
      <meshPhysicalMaterial color="#d8fff7" transparent opacity={0.2} roughness={0.08} transmission={0.9} thickness={0.35} side={2} />
    </mesh>
    <mesh ref={liquid} position={[0, -0.49, 0]}>
      <cylinderGeometry args={[0.43, 0.34, 0.2, 36]} />
      <meshStandardMaterial color={tint} emissive={tint} emissiveIntensity={0.14} transparent opacity={0.72} roughness={0.16} />
    </mesh>
  </group>;
}

export default function FuturisticLab() {
  const leftRef = useRef();
  const rightRef = useRef();
  const productRef = useRef();
  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    if (leftRef.current) leftRef.current.rotation.y = Math.sin(time * 0.22) * 0.07;
    if (rightRef.current) rightRef.current.rotation.y = -Math.sin(time * 0.22) * 0.07;
    if (productRef.current) productRef.current.scale.setScalar(0.84 + (Math.sin(time * 1.1) + 1) * 0.035);
  });

  return <group name="lab-reveal" position={[0, -0.2, 0]}>
    <mesh position={[0, -1.1, 0]} receiveShadow>
      <boxGeometry args={[5.4, 0.25, 2.3]} />
      <meshStandardMaterial color="#553928" roughness={0.34} metalness={0.13} />
    </mesh>
    <mesh position={[0, -0.94, 0]}>
      <boxGeometry args={[5.48, 0.045, 2.36]} />
      <meshStandardMaterial color="#d8b984" roughness={0.27} />
    </mesh>
    <group ref={leftRef} position={[-1.65, -0.05, 0.2]}><Flask position={[0, 0, 0]} tint="#57b7e6" scale={0.92} /></group>
    <group ref={rightRef} position={[1.65, -0.05, 0.2]}><Flask position={[0, 0, 0]} tint="#7be2c6" scale={0.92} /></group>
    <mesh ref={productRef} position={[0, -0.14, 0.24]}>
      <sphereGeometry args={[0.48, 32, 24]} />
      <meshBasicMaterial color="#91fff0" transparent opacity={0.12} wireframe />
    </mesh>
    <Sparkles count={44} scale={[4.3, 2.5, 1.5]} size={2.4} speed={0.28} opacity={0.56} color="#7ce8dc" position={[0, 0.5, 0.25]} />
    <pointLight position={[0, 0.7, 1.2]} color="#76dfdb" intensity={1.1} distance={5} />
    <pointLight position={[-2, 0.2, -0.4]} color="#5c8ff5" intensity={0.75} distance={4} />
    <pointLight position={[2, 0.2, -0.4]} color="#8b72e8" intensity={0.75} distance={4} />
  </group>;
}
