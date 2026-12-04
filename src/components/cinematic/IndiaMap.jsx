import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

// A deliberately stylized, approximate outline. Pins use approximate city coordinates;
// it is presented as an orientation graphic, not satellite or survey mapping.
const outline = [
  [74, 37], [76, 35.7], [78, 35.2], [79.5, 33.7], [80.5, 32.3], [82.3, 31.4],
  [84, 30.1], [86.4, 29.5], [88.2, 27.8], [90.5, 26.8], [92.3, 26.4], [94, 27.5],
  [96.6, 27.1], [95.3, 25.1], [94.3, 23.1], [92.2, 22.1], [90, 22.2], [88.2, 21.7],
  [86.7, 20.7], [85.7, 18.9], [84.2, 17.1], [83.2, 15.2], [82.1, 13.6], [80.9, 11.7],
  [79.2, 9.5], [77.7, 8], [76.1, 9.5], [75.2, 12], [74, 14.7], [72.8, 17.6],
  [71.2, 20.1], [69.7, 22], [68.2, 23.5], [69.1, 25], [71.2, 26.8], [72.4, 28.2],
  [73.1, 30.1], [74.5, 31.6], [75.4, 33.2], [74, 35],
];

const cities = [
  ['Amritsar', 31.634, 74.873], ['Shimla', 31.104, 77.173], ['Chandigarh', 30.734, 76.779],
  ['Ambala', 30.378, 76.776], ['Delhi', 28.614, 77.209], ['Jaipur', 26.912, 75.787], ['Kolkata', 22.573, 88.364],
  ['Mumbai', 19.076, 72.878], ['Hyderabad', 17.385, 78.487], ['Bengaluru', 12.972, 77.595],
  ['Chennai', 13.083, 80.271],
];

const project = (lon, lat) => [((lon - 82.4) / 14.8) * 2.15, ((lat - 22.3) / 15.5) * 2.6, 0.06];

function LocationPin({ point, progress, index }) {
  const start = 0.05 + index * 0.055;
  const appear = THREE.MathUtils.clamp((progress - start) / 0.025, 0, 1);
  const active = progress >= start && progress < start + 0.09;
  return <group position={point} scale={0.75 + appear * 0.25}>
    <mesh position={[0, 0, 0.04]}>
      <sphereGeometry args={[0.035, 18, 18]} />
      <meshBasicMaterial color="#aaffee" transparent opacity={0.12 + appear * 0.88} />
    </mesh>
    <mesh position={[0, 0, 0.035]}>
      <torusGeometry args={[0.07, 0.006, 6, 32]} />
      <meshBasicMaterial color="#79ebdc" transparent opacity={appear * 0.7} />
    </mesh>
    {active && <mesh position={[0, 0.12, 0.08]}>
      <ringGeometry args={[0.085, 0.11, 32]} />
      <meshBasicMaterial color="#effff9" transparent opacity={.9} side={THREE.DoubleSide} />
    </mesh>}
  </group>;
}

function CityLabel({ label, position }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 360; canvas.height = 88;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#071a28ee';
    ctx.strokeStyle = '#74ead7';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(3, 3, 354, 82, 40); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e9fffa';
    ctx.font = '700 34px Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label.toUpperCase(), 180, 45);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [label]);
  return <sprite position={position} scale={[.9, .22, 1]}>
    <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} />
  </sprite>;
}

export default function IndiaMap({ progress = 0 }) {
  const shape = useMemo(() => {
    const region = new THREE.Shape();
    outline.forEach(([lon, lat], index) => {
      const [x, y] = project(lon, lat);
      if (index === 0) region.moveTo(x, y); else region.lineTo(x, y);
    });
    region.closePath();
    return region;
  }, []);
  const border = useMemo(() => [...outline, outline[0]].map(([lon, lat]) => project(lon, lat)), []);
  const route = useMemo(() => [cities[2], cities[3], cities[4]].map(([, lat, lon]) => project(lon, lat)), []);

  return <group name="india-map">
    <mesh position={[0, 0, -0.08]}>
      <shapeGeometry args={[shape, 2]} />
      <meshStandardMaterial color="#123d55" emissive="#0b344b" emissiveIntensity={0.65} roughness={0.38} metalness={0.32} />
    </mesh>
    <Line points={border} color="#6be9d9" lineWidth={2} transparent opacity={0.9} />
    <Line points={route} color="#7b9dff" lineWidth={1.4} transparent opacity={0.6} dashed dashScale={4} gapSize={2} />
    {cities.map(([name, lat, lon], index) => <LocationPin key={name} point={project(lon, lat)} index={index} progress={progress} />)}
    <CityLabel label="Chandigarh" position={[-.92, 1.57, .12]} />
    <CityLabel label="Ambala" position={[-.2, 1.34, .12]} />
    <CityLabel label="Delhi" position={[-.82, .91, .12]} />
  </group>;
}
