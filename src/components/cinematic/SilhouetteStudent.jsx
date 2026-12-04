import { useRef } from 'react';
import { Sparkles } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const silhouette = new THREE.MeshBasicMaterial({ color: '#02070c' });
const glass = new THREE.MeshPhysicalMaterial({ color: '#c5fff4', transparent: true, opacity: 0.2, roughness: 0.12, metalness: 0.02, transmission: 0.82, thickness: 0.15, side: THREE.DoubleSide });

export default function SilhouetteStudent() {
  const bodyRef = useRef();
  const armRef = useRef();
  const streamRef = useRef();
  const liquidRef = useRef();
  const copperRef = useRef();

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    if (bodyRef.current) bodyRef.current.position.y = Math.sin(time * 0.7) * 0.018;
    if (armRef.current) armRef.current.rotation.z = -0.08 + Math.sin(time * 0.58) * 0.035;
    if (streamRef.current) streamRef.current.scale.y = 0.74 + (Math.sin(time * 5) + 1) * 0.12;
    if (liquidRef.current) liquidRef.current.material.color.lerpColors(new THREE.Color('#338add'), new THREE.Color('#5cb9a1'), (Math.sin(time * 0.22) + 1) * 0.5);
    if (copperRef.current) copperRef.current.rotation.y = Math.sin(time * 0.35) * 0.08;
  });

  return <group name="silhouette-experiment" position={[0, -0.1, 0]}>
    {/* A faceless, fully black student silhouette; the experiment remains the focus. */}
    <group ref={bodyRef} position={[-0.55, 0, -0.66]}>
      <mesh position={[0, 2.32, 0]} material={silhouette} castShadow>
        <sphereGeometry args={[0.37, 32, 24]} />
      </mesh>
      <mesh position={[0, 1.43, 0]} material={silhouette} castShadow>
        <capsuleGeometry args={[0.42, 0.92, 8, 20]} />
      </mesh>
      <mesh position={[-0.5, 1.35, 0]} rotation={[0, 0, 0.2]} material={silhouette} castShadow>
        <capsuleGeometry args={[0.13, 0.76, 6, 12]} />
      </mesh>
      <group ref={armRef} position={[0.33, 1.78, 0]}>
        <mesh position={[0.24, -0.37, 0]} rotation={[0, 0, -0.56]} material={silhouette} castShadow>
          <capsuleGeometry args={[0.13, 0.66, 6, 12]} />
        </mesh>
        <mesh position={[0.47, -0.7, 0]} material={silhouette} castShadow>
          <sphereGeometry args={[0.14, 16, 12]} />
        </mesh>
        <group position={[0.52, -0.78, 0.06]} rotation={[0, 0, 0.2]}>
          <mesh position={[0, -0.16, 0]}>
            <cylinderGeometry args={[0.055, 0.075, 0.34, 12]} />
            <meshPhysicalMaterial color="#e9ffff" transparent opacity={0.72} roughness={0.18} transmission={0.6} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.2, 10]} />
            <meshStandardMaterial color="#c76a62" roughness={0.35} />
          </mesh>
        </group>
      </group>
      <pointLight position={[0, 1.2, -0.42]} color="#64d8de" intensity={1.5} distance={3.2} />
      <pointLight position={[-0.8, 1.5, -0.45]} color="#927cff" intensity={0.8} distance={3} />
    </group>

    {/* Worktop and genuine glassware shapes, rather than a sphere standing in for a beaker. */}
    <mesh position={[0, -0.8, 0.05]} receiveShadow>
      <boxGeometry args={[4.25, 0.2, 1.55]} />
      <meshStandardMaterial color="#5c3e2f" roughness={0.32} metalness={0.12} />
    </mesh>
    <mesh position={[0, -0.68, 0.05]}>
      <boxGeometry args={[4.32, 0.035, 1.62]} />
      <meshStandardMaterial color="#d3af79" roughness={0.27} metalness={0.08} />
    </mesh>
    <mesh position={[0.82, -0.12, 0.42]} material={glass}>
      <cylinderGeometry args={[0.48, 0.39, 1.05, 48, 1, true]} />
    </mesh>
    <mesh position={[0.82, 0.41, 0.42]} rotation={[Math.PI / 2, 0, 0]} material={glass}>
      <torusGeometry args={[0.48, 0.018, 10, 48]} />
    </mesh>
    <mesh ref={liquidRef} position={[0.82, -0.43, 0.42]}>
      <cylinderGeometry args={[0.37, 0.36, 0.28, 40]} />
      <meshStandardMaterial color="#338add" transparent opacity={0.76} roughness={0.2} />
    </mesh>
    <mesh ref={copperRef} position={[0.82, -0.565, 0.42]}>
      <cylinderGeometry args={[0.22, 0.22, 0.035, 32]} />
      <meshStandardMaterial color="#b76543" roughness={0.28} metalness={0.72} />
    </mesh>
    <mesh ref={streamRef} position={[0.82, 0.56, 0.43]}>
      <cylinderGeometry args={[0.016, 0.024, 0.35, 10]} />
      <meshBasicMaterial color="#a5fff0" transparent opacity={0.76} />
    </mesh>
    <Sparkles count={20} scale={[1.2, 1.45, 0.8]} size={1.8} speed={0.22} opacity={0.52} color="#83eddb" position={[0.82, 0.13, 0.42]} />

    {/* Stands and bottles frame the experiment without obscuring it. */}
    <mesh position={[-1.1, -0.38, 0.42]}>
      <cylinderGeometry args={[0.11, 0.11, 0.62, 24, 1, true]} />
      <meshPhysicalMaterial color="#baf4ea" transparent opacity={0.3} roughness={0.12} transmission={0.7} />
    </mesh>
    <mesh position={[1.95, -0.38, 0.42]}>
      <cylinderGeometry args={[0.12, 0.12, 0.62, 24, 1, true]} />
      <meshPhysicalMaterial color="#baf4ea" transparent opacity={0.28} roughness={0.12} transmission={0.7} />
    </mesh>
    <pointLight position={[0.82, 0.35, 0.95]} color="#6fe8d4" intensity={0.7} distance={2.5} />
  </group>;
}
