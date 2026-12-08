import { memo, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { orderImmiscibleLayers, volumeToFill } from "../../../3d/liquids";

function LiquidVolume({
  position = [0, 0, 0],
  scale = 1,
  shape = "cylinder",
  fill = 0.5,
  volumeMl,
  maxVolumeMl,
  layers = [],
  color = "#38bdf8",
  swirl = false,
  quality = "medium",
}) {
  const liquidTilt = useRef();
  const surfaceRef = useRef();
  const spring = useRef({ x: 0, z: 0, vx: 0, vz: 0 });
  const phase = useRef(0);
  const orderedLayers = useMemo(() => orderImmiscibleLayers(layers), [layers]);
  const totalLayerVolume = orderedLayers.reduce((sum, layer) => sum + Math.max(0, Number(layer.volumeMl) || 0), 0);
  const effectiveVolume = volumeMl ?? (totalLayerVolume || null);
  const normalizedFill = THREE.MathUtils.clamp(
    effectiveVolume != null && maxVolumeMl != null ? volumeToFill(effectiveVolume, maxVolumeMl, shape) : fill,
    0.01,
    0.96
  );
  const height = 0.72 * normalizedFill;
  const bottomRadius = shape === "cylinder" ? 0.405 : 0.48;
  const topRadius = shape === "cylinder" ? 0.405 : THREE.MathUtils.lerp(0.46, 0.2, normalizedFill);
  const segments = quality === "low" ? 24 : 40;
  const surfaceGeometry = useMemo(() => new THREE.CircleGeometry(topRadius * 0.985, segments), [topRadius, segments]);
  const liquidSegments = useMemo(() => {
    if (!totalLayerVolume) return [{ id: "solution", color, bottom: 0, top: height }];
    let bottom = 0;
    return orderedLayers.map((layer, index) => {
      const segmentHeight = height * Math.max(0, Number(layer.volumeMl) || 0) / totalLayerVolume;
      const segment = { id: layer.id ?? `layer-${index}`, color: layer.color ?? color, bottom, top: bottom + segmentHeight };
      bottom += segmentHeight;
      return segment;
    });
  }, [color, height, orderedLayers, totalLayerVolume]);
  const surfaceColor = liquidSegments[liquidSegments.length - 1]?.color ?? color;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const state = spring.current;
    phase.current += dt * (swirl ? 9 : 2.2);
    const driving = swirl ? 0.052 : 0.006;
    const targetX = Math.sin(phase.current) * driving;
    const targetZ = Math.cos(phase.current * 0.83) * driving;
    state.vx += ((targetX - state.x) * 24 - state.vx * 7) * dt;
    state.vz += ((targetZ - state.z) * 24 - state.vz * 7) * dt;
    state.x += state.vx * dt;
    state.z += state.vz * dt;
    if (liquidTilt.current) {
      liquidTilt.current.rotation.x = state.x;
      liquidTilt.current.rotation.z = state.z;
    }

    if (surfaceRef.current) {
      const positions = surfaceRef.current.geometry.attributes.position;
      for (let index = 0; index < positions.count; index += 1) {
        const x = positions.getX(index);
        const y = positions.getY(index);
        const radial = Math.hypot(x, y);
        const edge = THREE.MathUtils.smoothstep(radial, topRadius * 0.55, topRadius);
        const wave = (Math.sin(x * 18 + phase.current) + Math.cos(y * 15 - phase.current * 0.8)) * 0.0028;
        positions.setZ(index, wave * (1 - edge * 0.35));
      }
      positions.needsUpdate = true;
      surfaceRef.current.geometry.computeVertexNormals();
    }
  });

  return (
    <group position={position} scale={[scale, scale, scale]}>
      <group ref={liquidTilt} position={[0, 0, 0]}>
        {liquidSegments.map((segment) => {
          const segmentHeight = Math.max(0.001, segment.top - segment.bottom);
          const lowerLevel = segment.bottom / 0.72;
          const upperLevel = segment.top / 0.72;
          const radiusAt = (level) => shape === "cylinder" ? bottomRadius : THREE.MathUtils.lerp(0.46, 0.2, level);
          return <mesh key={segment.id} position={[0, 0.06 + (segment.bottom + segment.top) / 2, 0]}>
            <cylinderGeometry args={[radiusAt(upperLevel), radiusAt(lowerLevel), segmentHeight, segments, 1]} />
            <meshPhysicalMaterial
              color={segment.color}
              roughness={0.16}
              metalness={0.02}
              transmission={0.08}
              thickness={0.11}
              ior={1.33}
              attenuationColor={segment.color}
              attenuationDistance={Math.max(0.14, segmentHeight * 1.25)}
              clearcoat={0.65}
              clearcoatRoughness={0.12}
              transparent
              opacity={0.88}
              depthWrite={false}
            />
          </mesh>;
        })}
        <mesh
          ref={surfaceRef}
          geometry={surfaceGeometry}
          position={[0, 0.06 + height, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <meshPhysicalMaterial color={surfaceColor} roughness={0.1} clearcoat={0.9} clearcoatRoughness={0.08} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.06 + height, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[topRadius * 0.94, 0.009, 6, segments]} />
          <meshBasicMaterial color={surfaceColor} transparent opacity={0.34} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

export default memo(LiquidVolume);
