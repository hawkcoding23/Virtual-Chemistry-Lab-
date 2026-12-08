import { memo, useEffect, useRef, useState } from "react";
import { Html, Text } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import ModelAsset from "../3d/ModelAsset";
import PrimitiveHumanoidBody from "./PrimitiveHumanoidBody";

function Humanoid({ position, role = "teacher", language = "en", safetyReady = false }) {
  const root = useRef();
  const head = useRef();
  const arm = useRef();
  const [nearby, setNearby] = useState(false);
  const [animation, setAnimation] = useState("idle");
  const greetingTimer = useRef(null);
  const { camera } = useThree();
  const teacher = role === "teacher";
  useEffect(() => () => window.clearTimeout(greetingTimer.current), []);
  useFrame((state) => {
    if (!root.current) return;
    const dx = camera.position.x - position[0];
    const dz = camera.position.z - position[2];
    const nextNearby = Math.hypot(dx, dz) < 5;
    if (nearby !== nextNearby) {
      setNearby(nextNearby);
      if (teacher && nextNearby) {
        setAnimation("wave");
        window.clearTimeout(greetingTimer.current);
        greetingTimer.current = window.setTimeout(() => setAnimation("talk"), 1500);
      } else {
        window.clearTimeout(greetingTimer.current);
        setAnimation(nextNearby ? "talk" : "idle");
      }
    }
    if (Math.hypot(dx, dz) < 8) root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, Math.atan2(dx, dz), 4, 1 / 60);
    if (head.current) head.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.55) * 0.04;
    if (arm.current) arm.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.75) * 0.045;
  });
  return <group ref={root} position={position}>
    {teacher
      ? <ModelAsset assetId="teacher" animation={animation} headLook
        fallback={<PrimitiveHumanoidBody teacher headRef={head} armRef={arm} />} />
      : <PrimitiveHumanoidBody headRef={head} />}
    <Text position={[0, 1.93, 0]} fontSize={0.105} color="#214a46" anchorX="center" outlineWidth={0.008} outlineColor="#f6f5e8">
      {teacher ? (language === "hi" ? "प्रयोगशाला शिक्षक" : "LAB TEACHER") : (language === "hi" ? "प्रयोगशाला सहायक" : "LAB ASSISTANT")}
    </Text>
    {teacher && nearby && <Html position={[0, 2.2, 0]} center distanceFactor={9} style={{ pointerEvents: "none" }}>
      <div className="lab-teacher-dialogue">{safetyReady ? (language === "hi" ? "अच्छा काम। अभिक्रिया से पहले समीकरण पढ़ें।" : "Good. Check the equation and safety notes before you begin.") : (language === "hi" ? "पहले कोट, दस्ताने और सुरक्षा चश्मा पहनें।" : "Please put on your coat, gloves, and safety goggles first.")}</div>
    </Html>}
  </group>;
}

function LabPeople({ language = "en", safetyReady = false }) {
  return <>
    <Humanoid position={[9, 0, -4]} role="teacher" language={language} safetyReady={safetyReady} />
    <Humanoid position={[-24, 0, 2]} role="assistant" language={language} safetyReady={safetyReady} />
  </>;
}

export default memo(LabPeople);
