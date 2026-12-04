import { Line } from '@react-three/drei';

const roads = [
  [[-1.25, -0.48, 0.06], [-0.6, -0.12, 0.06], [0.1, 0.22, 0.06], [1.25, 0.38, 0.06]],
  [[-1.15, 0.68, 0.06], [-0.54, 0.34, 0.06], [0.04, 0.1, 0.06], [0.9, -0.34, 0.06]],
  [[-0.4, -0.9, 0.06], [-0.18, -0.3, 0.06], [0.2, 0.32, 0.06], [0.42, 0.94, 0.06]],
  [[0.64, -0.84, 0.06], [0.32, -0.18, 0.06], [0.18, 0.36, 0.06], [-0.08, 0.92, 0.06]],
];
const blocks = [
  [-.92,.39,.16,.13],[-.67,.15,.11,.19],[-.43,.52,.18,.1],[-.18,-.04,.16,.15],
  [.38,.62,.14,.12],[.72,.24,.18,.11],[.88,-.25,.12,.19],[-.82,-.49,.2,.1],
  [-.33,-.62,.15,.13],[.12,-.51,.22,.1],[.66,-.63,.15,.16],[-.06,.78,.11,.11],
];

export default function AmbalaMap() {
  return <group name="ambala-map">
    <mesh position={[0, 0, -0.12]} rotation={[-0.18, 0, 0]}>
      <boxGeometry args={[3.1, 2.45, 0.22]} />
      <meshStandardMaterial color="#112d3c" emissive="#0d3d53" emissiveIntensity={0.45} roughness={0.46} metalness={0.3} />
    </mesh>
    {roads.map((points, index) => <group key={index}>
      <Line points={points} color="#9cb8c4" lineWidth={5} transparent opacity={0.42} />
      <Line points={points.map(([x,y,z]) => [x,y,z + 0.012])} color="#56cfd0" lineWidth={1.1} transparent opacity={0.85} dashed dashScale={4} gapSize={2} />
    </group>)}
    {blocks.map(([x, y, width, depth], index) => <mesh key={index} position={[x, y, 0.02 + (index % 3) * 0.018]}>
      <boxGeometry args={[width, depth, 0.08 + (index % 4) * 0.025]} />
      <meshStandardMaterial color={index % 3 === 0 ? '#315d68' : '#274b5e'} emissive="#28747a" emissiveIntensity={0.12} roughness={0.5} />
    </mesh>)}
    <group position={[0.2, 0.2, 0.2]}>
      <mesh position={[0, .14, 0]}>
        <sphereGeometry args={[.09, 24, 24]} />
        <meshBasicMaterial color="#a6fff0" />
      </mesh>
      <mesh>
        <torusGeometry args={[.23, .012, 8, 48]} />
        <meshBasicMaterial color="#77ecda" transparent opacity={.82} />
      </mesh>
    </group>
  </group>;
}
