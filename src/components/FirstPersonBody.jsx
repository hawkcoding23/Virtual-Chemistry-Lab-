import { createPortal, useFrame, useThree } from "@react-three/fiber";
import { memo, useRef } from "react";

/** Tiny camera-space trouser hems and shoes; torso and head stay hidden. */
function FirstPersonBody() {
  const lowerBody = useRef();
  const { camera } = useThree();
  useFrame(() => {
    if (lowerBody.current) lowerBody.current.visible = camera.rotation.x < -0.88;
  });

  return createPortal(<group ref={lowerBody} visible={false}>
    {[-1, 1].map((side) => <group key={side} position={[side * 0.14, -0.98, -1.15]}>
      <mesh position={[0, -0.08, 0]}><capsuleGeometry args={[0.075, 0.28, 5, 8]} /><meshStandardMaterial color="#34434a" roughness={0.88} /></mesh>
      <mesh position={[0, -0.31, -0.055]} rotation={[-0.1, 0, 0]}><capsuleGeometry args={[0.09, 0.13, 5, 8]} /><meshStandardMaterial color="#26383f" roughness={0.75} /></mesh>
      <mesh position={[0, -0.39, -0.035]}><boxGeometry args={[0.16, 0.025, 0.15]} /><meshStandardMaterial color="#1d292e" roughness={0.72} /></mesh>
    </group>)}
  </group>, camera);
}

export default memo(FirstPersonBody);
