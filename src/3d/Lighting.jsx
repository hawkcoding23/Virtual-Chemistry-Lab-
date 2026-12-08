export default function LabLighting({ quality = "medium" }) {
  const shadows = quality !== "low";
  return <>
    <hemisphereLight args={["#f4f8ff", "#675f55", 0.72]} />
    <ambientLight intensity={0.16} />
    <directionalLight
      position={[-6, 12, 5]}
      color="#f5fbff"
      intensity={1.28}
      castShadow={shadows}
      shadow-mapSize-width={quality === "high" ? 2048 : quality === "medium" ? 1024 : 512}
      shadow-mapSize-height={quality === "high" ? 2048 : quality === "medium" ? 1024 : 512}
      shadow-camera-left={-28}
      shadow-camera-right={28}
      shadow-camera-top={16}
      shadow-camera-bottom={-16}
      shadow-bias={-0.00015}
      shadow-normalBias={0.025}
    />
    {quality === "high" && [[-10, 5.8, -5], [10, 5.8, -5]].map((position) => (
      <pointLight key={position.join(":")} position={position} color="#eef8ff" intensity={0.1} distance={9} decay={2} />
    ))}
  </>;
}
