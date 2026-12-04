import { useEffect } from 'react';
import { useLoader } from '@react-three/fiber';
import * as THREE from 'three';

export default function SchoolGate() {
  const image = useLoader(THREE.TextureLoader, '/school-gate.jpg');

  useEffect(() => {
    // The supplied image is a circular crop on a dark square. Sample the photo
    // itself and keep the identifying portrait at its far right edge out of frame.
    image.colorSpace = THREE.SRGBColorSpace;
    image.wrapS = THREE.ClampToEdgeWrapping;
    image.wrapT = THREE.ClampToEdgeWrapping;
    image.repeat.set(0.72, 0.78);
    image.offset.set(0.1, 0.1);
    image.needsUpdate = true;
  }, [image]);

  return <group name="actual-school-gate" position={[0, 0.05, 0]}>
    <mesh position={[0, 0, -0.18]}>
      <circleGeometry args={[2.02, 96]} />
      <meshStandardMaterial color="#071923" emissive="#0b2637" emissiveIntensity={0.3} roughness={0.25} metalness={0.35} />
    </mesh>
    <mesh position={[0, 0, -0.14]}>
      <torusGeometry args={[2.02, 0.055, 10, 120]} />
      <meshBasicMaterial color="#74dfd5" transparent opacity={0.92} />
    </mesh>
    <mesh position={[0, 0, -0.1]}>
      <torusGeometry args={[1.9, 0.008, 6, 120]} />
      <meshBasicMaterial color="#83b8fa" transparent opacity={0.58} />
    </mesh>
    <mesh position={[0, 0, 0]}>
      <circleGeometry args={[1.94, 96]} />
      <meshBasicMaterial map={image} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
    <pointLight position={[0, 0, 1.4]} color="#89eadc" intensity={0.7} distance={5} />
  </group>;
}
