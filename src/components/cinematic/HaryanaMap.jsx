import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

const outline = [
  [74.45, 30.42], [74.75, 30.82], [75.45, 30.96], [76.15, 30.82], [76.62, 30.57],
  [77.23, 30.34], [77.58, 30.08], [77.45, 29.67], [77.16, 29.28], [77.35, 28.68],
  [77.18, 28.18], [76.95, 27.78], [76.43, 27.62], [75.97, 27.78], [75.49, 28.01],
  [75.02, 28.17], [74.72, 28.6], [74.46, 29.03], [74.52, 29.6], [74.45, 30.42],
];
const towns = [
  ['Ambala', 30.378, 76.776], ['Panchkula', 30.694, 76.860], ['Yamunanagar', 30.129, 77.267],
  ['Kurukshetra', 29.969, 76.878], ['Karnal', 29.685, 76.990], ['Sonipat', 28.993, 77.015],
  ['Rohtak', 28.895, 76.606], ['Gurugram', 28.459, 77.026], ['Faridabad', 28.408, 77.317], ['Hisar', 29.149, 75.721],
];
const project = (lon, lat) => [((lon - 76.02) / 1.75) * 1.48, ((lat - 29.28) / 1.88) * 1.7, 0.08];

function CityDot({ lat, lon, index, progress }) {
  const start = 0.05 + index * 0.06;
  const opacity = THREE.MathUtils.clamp((progress - start) / 0.025, 0, 1);
  const active = progress >= start && progress < start + 0.08;
  return <group position={project(lon, lat)} scale={0.85 + opacity * 0.15}>
    <mesh><sphereGeometry args={[0.028, 16, 16]} /><meshBasicMaterial color="#a6fff0" transparent opacity={opacity} /></mesh>
    <mesh><torusGeometry args={[0.052, 0.005, 6, 24]} /><meshBasicMaterial color="#7ce8da" transparent opacity={opacity * 0.7} /></mesh>
    {active && <mesh position={[0, 0.12, 0.05]}>
      <ringGeometry args={[0.065, 0.085, 24]} />
      <meshBasicMaterial color="#effff9" transparent opacity={.9} side={THREE.DoubleSide} />
    </mesh>}
  </group>;
}

export default function HaryanaMap({ progress = 0 }) {
  const shape = useMemo(() => {
    const region = new THREE.Shape();
    outline.forEach(([lon, lat], index) => {
      const [x, y] = project(lon, lat);
      if (index === 0) region.moveTo(x, y); else region.lineTo(x, y);
    });
    region.closePath();
    return region;
  }, []);
  const border = useMemo(() => outline.map(([lon, lat]) => project(lon, lat)), []);

  return <group name="haryana-map">
    <mesh position={[0, 0, -0.06]}>
      <shapeGeometry args={[shape, 2]} />
      <meshStandardMaterial color="#174858" emissive="#126b70" emissiveIntensity={0.45} roughness={0.4} metalness={0.2} />
    </mesh>
    <Line points={border} color="#83f0de" lineWidth={2} transparent opacity={0.95} />
    {towns.map(([name, lat, lon], index) => <CityDot key={name} lat={lat} lon={lon} index={index} progress={progress} />)}
  </group>;
}
