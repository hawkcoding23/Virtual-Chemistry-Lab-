import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const land = [
  [[-168,72],[-145,70],[-132,55],[-124,49],[-125,40],[-117,32],[-108,29],[-104,22],[-96,18],[-90,20],[-84,25],[-80,32],[-75,38],[-66,45],[-60,53],[-72,59],[-88,61],[-101,70],[-120,73],[-138,69],[-151,72]],
  [[-81,12],[-74,9],[-70,2],[-68,-7],[-64,-13],[-68,-22],[-72,-30],[-75,-41],[-70,-53],[-64,-55],[-58,-48],[-54,-36],[-50,-25],[-46,-14],[-48,-5],[-54,1],[-61,8],[-70,11]],
  [[-10,36],[-9,44],[-5,51],[2,55],[8,58],[16,55],[22,60],[31,60],[37,55],[32,48],[28,44],[20,41],[16,37],[10,36],[3,42],[-2,43]],
  [[-18,35],[-7,37],[7,36],[18,32],[29,30],[34,22],[42,12],[50,8],[44,-2],[41,-12],[35,-20],[31,-29],[22,-34],[17,-30],[12,-18],[8,-6],[2,5],[-6,4],[-11,13],[-17,22]],
  [[30,70],[42,66],[53,70],[66,68],[77,72],[91,72],[103,67],[115,65],[127,57],[139,54],[151,59],[163,56],[174,51],[166,44],[157,40],[145,43],[135,38],[128,34],[121,27],[116,19],[109,13],[103,8],[99,2],[94,8],[87,20],[81,22],[77,8],[72,8],[68,24],[61,26],[57,33],[50,39],[42,43],[36,51],[29,58]],
  [[-8,58],[-3,59],[0,55],[-2,51],[-5,50],[-8,54]],
  [[-52,60],[-44,61],[-38,68],[-42,78],[-50,82],[-60,78],[-61,70]],
  [[112,-11],[120,-16],[129,-15],[137,-13],[145,-17],[153,-25],[151,-34],[145,-39],[136,-36],[129,-32],[121,-33],[115,-27],[113,-19]],
  [[47,-13],[50,-17],[49,-24],[45,-25],[43,-19]],
  [[130,32],[135,34],[140,40],[143,44],[139,46],[135,42]],
  [[96,6],[105,4],[116,-2],[127,-4],[132,-7],[125,-9],[116,-7],[108,-5],[101,-2]],
];

function makeEarthTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const ocean = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  ocean.addColorStop(0, '#103858');
  ocean.addColorStop(.48, '#0b5278');
  ocean.addColorStop(1, '#071d3c');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const point = ([longitude, latitude]) => [
    ((longitude + 180) / 360) * canvas.width,
    ((90 - latitude) / 180) * canvas.height,
  ];
  land.forEach((polygon, index) => {
    const colors = ['#3c897c', '#4b9b78', '#5a9e7d', '#408a71'];
    const path = new Path2D();
    polygon.forEach((coordinate, i) => {
      const [x, y] = point(coordinate);
      if (i === 0) path.moveTo(x, y); else path.lineTo(x, y);
    });
    path.closePath();
    ctx.fillStyle = colors[index % colors.length];
    ctx.strokeStyle = '#9dcab184';
    ctx.lineWidth = 2;
    ctx.fill(path);
    ctx.stroke(path);
    ctx.save();
    ctx.clip(path);
    const relief = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    relief.addColorStop(0, '#c8d89a36');
    relief.addColorStop(.55, '#c8d89a00');
    relief.addColorStop(1, '#072e4388');
    ctx.fillStyle = relief;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  });

  // Fine latitude/longitude guides make the globe read as a geographic model.
  ctx.strokeStyle = '#93d8e21b';
  ctx.lineWidth = 1;
  for (let latitude = -60; latitude <= 60; latitude += 30) {
    const y = ((90 - latitude) / 180) * canvas.height;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }
  for (let longitude = -150; longitude < 180; longitude += 30) {
    const x = ((longitude + 180) / 360) * canvas.width;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeCloudTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  for (let i = 0; i < 160; i++) {
    const x = (i * 197 + 53) % canvas.width;
    const y = (i * 113 + 37) % canvas.height;
    const width = 10 + ((i * 23) % 45);
    const height = 2 + ((i * 7) % 9);
    ctx.fillStyle = `rgba(226,247,255,${0.035 + ((i * 11) % 30) / 1000})`;
    ctx.beginPath(); ctx.ellipse(x, y, width, height, .22, 0, Math.PI * 2); ctx.fill();
  }
  return new THREE.CanvasTexture(canvas);
}

export default function Earth() {
  const globe = useRef();
  const cloudLayer = useRef();
  const earthTexture = useMemo(makeEarthTexture, []);
  const cloudTexture = useMemo(makeCloudTexture, []);
  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    if (globe.current) {
      globe.current.rotation.y = time * .035;
      globe.current.rotation.x = Math.sin(time * .08) * .018;
    }
    if (cloudLayer.current) cloudLayer.current.rotation.y = time * .042;
  });

  return <group name="earth-globe" scale={1.72}>
    <mesh ref={globe}>
      <sphereGeometry args={[1, 96, 96]} />
      <meshStandardMaterial map={earthTexture} roughness={.82} metalness={.04} />
    </mesh>
    <mesh ref={cloudLayer} scale={1.008}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshBasicMaterial map={cloudTexture} transparent opacity={.74} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
    <mesh scale={1.055}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshBasicMaterial color="#56cbff" transparent opacity={.13} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
    <mesh scale={1.09}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshBasicMaterial color="#35a9ff" transparent opacity={.09} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
    <directionalLight position={[3, 2, 5]} intensity={2.2} color="#fff3dc" />
    <directionalLight position={[-4, -1, -3]} intensity={.72} color="#4a99ff" />
  </group>;
}
