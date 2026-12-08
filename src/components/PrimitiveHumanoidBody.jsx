/** Original simple character meshes remain the no-asset fallback for the teacher and assistant. */
export default function PrimitiveHumanoidBody({ teacher = false, headRef, armRef }) {
  const clothes = teacher ? "#e9eee8" : "#397c83";
  return <group>
    <mesh castShadow position={[0, 0.82, 0]}><cylinderGeometry args={[0.21, 0.25, 0.82, 12]} /><meshStandardMaterial color={clothes} roughness={0.78} /></mesh>
    <mesh ref={headRef} castShadow position={[0, 1.5, 0]}><sphereGeometry args={[0.25, 18, 14]} /><meshStandardMaterial color="#bd8f72" roughness={0.88} /></mesh>
    <mesh castShadow position={[0, 1.66, -0.015]}><sphereGeometry args={[0.25, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={teacher ? "#5b4637" : "#242c36"} roughness={0.9} /></mesh>
    {[-1, 1].map((side) => <group key={`eye-${side}`} position={[side * 0.082, 1.535, 0.218]}>
      <mesh><sphereGeometry args={[0.036, 10, 8]} /><meshStandardMaterial color="#f7f4eb" roughness={0.5} /></mesh>
      <mesh position={[0, 0, 0.027]}><sphereGeometry args={[0.019, 8, 6]} /><meshStandardMaterial color="#26383c" roughness={0.4} /></mesh>
    </group>)}
    <mesh position={[0, 1.475, 0.238]}><sphereGeometry args={[0.035, 8, 7]} scale={[0.75, 1, 0.7]} /><meshStandardMaterial color="#a8735d" roughness={0.8} /></mesh>
    <mesh position={[0, 1.425, 0.226]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.045, 0.008, 5, 12, Math.PI]} /><meshStandardMaterial color="#754c43" roughness={0.8} /></mesh>
    {!teacher && <mesh castShadow position={[0, 1.32, 0]}><cylinderGeometry args={[0.11, 0.13, 0.1, 10]} /><meshStandardMaterial color="#e5b594" roughness={0.9} /></mesh>}
    {teacher && <>
      <mesh position={[0, 0.92, 0.218]}><boxGeometry args={[0.12, 0.35, 0.018]} /><meshStandardMaterial color="#f8f7ef" roughness={0.8} /></mesh>
      {[-1, 1].map((side) => <mesh key={`pocket-${side}`} position={[side * 0.12, 0.91, 0.218]}><boxGeometry args={[0.11, 0.14, 0.025]} /><meshStandardMaterial color="#dbe5de" roughness={0.8} /></mesh>)}
      {[1.18, 1.04, 0.9].map((y) => <mesh key={`button-${y}`} position={[0, y, 0.232]}><sphereGeometry args={[0.018, 8, 6]} /><meshStandardMaterial color="#587e7d" roughness={0.65} /></mesh>)}
    </>}
    {[-1, 1].map((side) => <group key={`limb-${side}`}>
      <mesh castShadow position={[side * 0.3, 0.88, 0]} rotation={[0, 0, side * -0.2]}><capsuleGeometry args={[0.085, 0.56, 4, 8]} /><meshStandardMaterial color={clothes} roughness={0.78} /></mesh>
      <mesh castShadow position={[side * 0.16, 0.24, 0]}><capsuleGeometry args={[0.1, 0.55, 4, 8]} /><meshStandardMaterial color="#303b43" roughness={0.88} /></mesh>
      <mesh castShadow position={[side * 0.16, 0.055, -0.07]}><boxGeometry args={[0.18, 0.11, 0.32]} /><meshStandardMaterial color="#283b42" roughness={0.7} /></mesh>
    </group>)}
    {teacher && <group ref={armRef} position={[0.31, 1.08, -0.04]}>
      <mesh castShadow position={[0.16, 0.18, -0.02]} rotation={[0, 0, -0.82]}><capsuleGeometry args={[0.07, 0.42, 4, 8]} /><meshStandardMaterial color="#e9eee8" roughness={0.78} /></mesh>
      <mesh castShadow position={[0.33, 0.34, -0.02]}><sphereGeometry args={[0.075, 10, 8]} /><meshStandardMaterial color="#bd8f72" roughness={0.85} /></mesh>
    </group>}
  </group>;
}
