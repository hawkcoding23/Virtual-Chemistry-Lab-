import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import AmbalaMap from './AmbalaMap';
import SchoolGate from './SchoolGate';
import SilhouetteStudent from './SilhouetteStudent';
import FuturisticLab from './FuturisticLab';
import * as THREE from 'three';

// Camera controller component that handles the cinematic camera animation
function CinematicCamera({ progress, onComplete }) {
  const { camera } = useThree();
  const cameraRef = useRef(camera);
  cameraRef.current = camera;

  useFrame(() => {
    // Scene definitions with camera positions, targets, and FOV
    const scenes = [
      // Begin directly at India, then zoom toward Haryana, Ambala and the school.
      {
        range: [0, 0.28],
        cameraPos: [0.35, 0.25, 8.6],
        target: [0, 0, 0],
        fov: 52,
      },
      // Haryana
      {
        range: [0.28, 0.46],
        cameraPos: [0.2, 0.1, 5.2],
        target: [0, 0, 0],
        fov: 57,
      },
      // Ambala
      {
        range: [0.46, 0.64],
        cameraPos: [0.1, 0.05, 3.4],
        target: [0, 0, 0],
        fov: 64,
      },
      // School gate
      {
        range: [0.64, 0.79],
        cameraPos: [0, 0.5, 2.5],
        target: [0, 0.5, 0],
        fov: 50,
      },
      // Student experiment
      {
        range: [0.79, 0.90],
        cameraPos: [1.5, 0.8, 3],
        target: [0, 0, 0],
        fov: 55,
      },
      // Lab reveal
      {
        range: [0.90, 1.0],
        cameraPos: [0, 1.7, 5],
        target: [0, 1.7, 0],
        fov: 70,
      },
    ];

    // Find current scene and interpolate
    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      const [start, end] = scene.range;

      if (progress >= start && progress <= end) {
        const localProgress = (progress - start) / (end - start);
        const nextScene = scenes[i + 1] || scene;

        // Interpolate camera position
        const pos = new THREE.Vector3().lerpVectors(
          new THREE.Vector3(...scene.cameraPos),
          new THREE.Vector3(...nextScene.cameraPos),
          localProgress
        );

        // Interpolate target
        const target = new THREE.Vector3().lerpVectors(
          new THREE.Vector3(...scene.target),
          new THREE.Vector3(...nextScene.target),
          localProgress
        );

        // Interpolate FOV
        const fov = THREE.MathUtils.lerp(scene.fov, nextScene.fov, localProgress);

        cameraRef.current.position.copy(pos);
        cameraRef.current.lookAt(target);
        cameraRef.current.fov = fov;
        cameraRef.current.updateProjectionMatrix();
        break;
      }
    }

    // Trigger completion when reaching end
    if (progress >= 0.99 && onComplete) {
      onComplete();
    }
  });

  return null;
}

// Particle field for space scene
function SpaceParticles() {
  const pointsRef = useRef();
  useFrame(({ clock }) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = clock.getElapsedTime() * 0.002;
      pointsRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.1) * 0.01;
    }
  });

  return <group ref={pointsRef}>
    <Stars radius={90} depth={55} count={620} factor={2.1} saturation={0.12} fade speed={0.18} />
  </group>;
}

function CinematicPlacePhoto({ progress }) {
  const place = progress >= 0.46 && progress < 0.64
    ? { src: "/ambala-aerial.png", alt: "Aerial view of Ambala", label: "AMBALA CITY · AERIAL VIEW" }
    : progress >= 0.64 && progress < 0.79
      ? { src: "/school-gate.jpg", alt: "Government Model Sanskriti Senior Secondary School, Police Line, Ambala", label: "GOVT. MODEL SANSKRITI SR. SEC. SCHOOL" }
      : null;
  if (!place) return null;
  const local = progress < 0.64 ? (progress - 0.46) / 0.18 : (progress - 0.64) / 0.15;
  return <figure className="cinematic-place-photo" style={{ "--photo-zoom": 0.96 + Math.max(0, Math.min(1, local)) * 0.07 }}>
    <img src={place.src} alt={place.alt} />
    <figcaption>{place.label}</figcaption>
  </figure>;
}

function CinematicMapGraphic({ progress }) {
  const isIndia = progress < 0.28;
  const isHaryana = progress >= 0.28 && progress < 0.46;
  if (!isIndia && !isHaryana) return null;
  // Stylized geographic outlines, drawn from lon/lat landmarks so the north,
  // peninsula, west coast and north-east read as India rather than a generic blob.
  const points = isIndia
    ? [[73.8,35.5],[75.5,36.8],[77.2,35.8],[78.7,34.9],[79.9,33.1],[81.6,31.8],[83.7,30.7],[85.4,29.9],[87.8,28.2],[89.2,27.0],[91.1,26.8],[92.4,26.0],[94.1,27.0],[96.0,27.3],[95.1,25.7],[93.3,24.3],[92.6,22.8],[91.7,22.0],[89.9,22.2],[88.0,21.6],[86.7,20.6],[85.6,19.0],[84.7,17.5],[83.6,16.0],[82.6,14.5],[81.5,12.5],[80.5,10.8],[79.8,9.4],[78.6,8.1],[77.7,8.8],[76.7,10.7],[75.9,12.7],[75.0,14.8],[74.3,16.7],[73.4,18.7],[72.5,20.1],[71.7,21.4],[70.8,22.5],[69.7,22.9],[68.7,23.8],[69.0,25.0],[70.3,26.0],[71.4,27.1],[72.2,28.1],[73.3,29.1],[74.6,30.2],[75.3,31.3],[74.8,32.7],[73.9,34.0]]
    : [[74.45,30.42],[74.73,30.79],[75.22,30.91],[75.63,30.86],[76.12,30.76],[76.59,30.59],[76.99,30.45],[77.31,30.18],[77.57,30.00],[77.48,29.63],[77.15,29.27],[77.28,28.88],[77.35,28.56],[77.18,28.23],[76.93,27.83],[76.57,27.67],[76.18,27.72],[75.78,27.89],[75.38,28.04],[74.95,28.22],[74.73,28.55],[74.50,28.91],[74.51,29.42],[74.40,29.89]];
  const view = isIndia ? { minX: 67.5, maxY: 37.3, scale: 10.5 } : { minX: 74, maxY: 31.2, scale: 70 };
  const project = ([lon, lat]) => [(lon - view.minX) * view.scale, (view.maxY - lat) * view.scale];
  const d = points.map((point, index) => {
    const [x, y] = project(point);
    return `${index ? "L" : "M"}${x},${y}`;
  }).join(" ") + " Z";
  const indiaCities = [
    { name: "NEW DELHI", point: [77.21, 28.61], dx: 7, dy: -5 },
    { name: "AHMEDABAD", point: [72.57, 23.02], dx: -44, dy: -7 },
    { name: "MUMBAI", point: [72.88, 19.08], dx: -35, dy: 12 },
    { name: "HYDERABAD", point: [78.49, 17.39], dx: -43, dy: 5 },
    { name: "CHENNAI", point: [80.27, 13.08], dx: 7, dy: 8 },
    { name: "KOLKATA", point: [88.36, 22.57], dx: 7, dy: 4 },
    { name: "BENGALURU", point: [77.59, 12.97], dx: -45, dy: 11 },
  ];
  const ambalaPoint = project(isIndia ? [76.78, 30.38] : [76.78, 30.38]);
  const indiaOffset = [5.25, 6.35];
  const indiaSize = [315, 315];
  const haryanaSize = [250, 250];
  const pin = isIndia ? [ambalaPoint[0] + indiaOffset[0], ambalaPoint[1] + indiaOffset[1]] : project([76.78, 30.38]);
  return <div className={`cinematic-map-graphic ${isIndia ? "map-india" : "map-haryana"}`}>
    <div className="cinematic-map-art">
    <svg viewBox={isIndia ? `0 0 ${indiaSize[0]} ${indiaSize[1]}` : `0 0 ${haryanaSize[0]} ${haryanaSize[1]}`} aria-hidden="true">
      <path className="map-land" d={d} />
      {isIndia && <>
        <path className="map-route" d={`M${pin[0] - 40} ${pin[1] - 35} Q${pin[0] - 18} ${pin[1] - 28} ${pin[0]} ${pin[1]}`} />
        {indiaCities.map(({ name, point, dx, dy }) => {
          const [x, y] = project(point);
          return <g className="map-city" key={name} transform={`translate(${x + indiaOffset[0]} ${y + indiaOffset[1]})`}>
            <circle r="1.5" />
            <text x={dx} y={dy}>{name}</text>
          </g>;
        })}
      </>}
      {!isIndia && <g className="map-ambala" transform={`translate(${pin[0]} ${pin[1]})`}>
        <circle r="4.5" /><text x="7" y="-5">AMBALA</text>
      </g>}
      <circle className="map-pin" cx={pin[0]} cy={pin[1]} r="2.5" />
      <circle className="map-pulse" cx={pin[0]} cy={pin[1]} r="6" />
    </svg>
    <span className="map-city-label">{isIndia ? "INDIA" : "HARYANA"}</span>
    </div>
    <aside className="cinematic-education-stats" aria-label={`${isIndia ? "India" : "Haryana"} school education statistics, UDISE Plus 2023–24`}>
      <span className="stats-kicker">{isIndia ? "INDIA · SCHOOL EDUCATION" : "HARYANA · SCHOOL EDUCATION"}</span>
      <div><b>{isIndia ? "24.80 cr" : "56.00 lakh"}</b><small>students enrolled</small></div>
      <div><b>{isIndia ? "12.75 cr" : "22.30 lakh"}</b><small>in government schools</small></div>
      <div><b>{isIndia ? "14.72 lakh" : "23,517"}</b><small>schools · all management</small></div>
      <div><b>{isIndia ? "10.18 lakh" : "14,374"}</b><small>government schools</small></div>
      <a href="https://dashboard.udiseplus.gov.in/report-new-v.5-demo2025/static/media/UDISE%2B2023_24_Booklet_nep.f2ab818294eb169c0adc.pdf" target="_blank" rel="noreferrer">UDISE+ 2023–24 ↗</a>
      <small className="stats-note">Science-stream totals are not separated in these summary tables.</small>
    </aside>
  </div>;
}

function CinematicSceneVisual({ progress }) {
  const isReaction = progress >= 0.79 && progress < 0.9;
  const isLabReveal = progress >= 0.9;
  if (!isReaction && !isLabReveal) return null;

  if (isReaction) {
    return <div className="cinematic-reaction-scene" aria-hidden="true">
      <div className="reaction-wall-art"><span>MATTER · PARTICLES</span><span>ATOMS · ELEMENTS</span><span>FORMULAE · BONDS</span></div>
      <div className="reaction-workbench">
        <div className="reaction-burner"><i className="reaction-flame" /><i className="burner-neck" /><i className="burner-base" /></div>
        <div className="magnesium-ribbon" />
        <div className="reaction-dish"><i className="magnesium-oxide-powder" /></div>
        <div className="reaction-equation">2Mg + O₂ → 2MgO</div>
      </div>
      <div className="reaction-glow" />
    </div>;
  }

  return <div className="cinematic-lab-reveal" aria-hidden="true">
    <div className="lab-ceiling" />
    <div className="lab-wall">
      <div className="lab-periodic-poster"><span>PERIODIC TABLE OF THE ELEMENTS</span><i /></div>
      <div className="lab-notes-poster"><b>MATTER & PARTICLES</b><i /><i /><i /></div>
      <div className="lab-notes-poster"><b>ATOMS & ELEMENTS</b><i /><i /><i /></div>
      <div className="lab-notes-poster"><b>FORMULAE & BONDS</b><i /><i /><i /></div>
      <div className="lab-notes-poster"><b>LAB SAFETY</b><i /><i /><i /></div>
      <div className="lab-window" />
    </div>
    <div className="lab-back-counter"><i /><i /><i /><i /><i /></div>
    <div className="lab-main-bench"><span>CHEMISTRY LABORATORY</span></div>
    <div className="lab-floor" />
  </div>;
}

export default function CinematicIntroduction({ onComplete }) {
  const containerRef = useRef(null);
  const trackRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const completeRef = useRef(false);

  const finishIntro = useCallback(() => {
    if (completeRef.current) return;
    completeRef.current = true;
    onComplete?.();
  }, [onComplete]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const updateProgress = () => {
      const maxScroll = container.scrollHeight - container.clientHeight;
      const progress = maxScroll > 0 ? container.scrollTop / maxScroll : 0;
      setScrollProgress(progress);
      if (progress >= 0.997) finishIntro();
    };
    container.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
    return () => {
      container.removeEventListener('scroll', updateProgress);
    };
  }, [finishIntro]);

  return (
    <div
      className="cinematic-container"
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label="Cinematic introduction. Scroll from India through Haryana and Ambala to the school laboratory."
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 999,
        overflowX: 'hidden',
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        touchAction: 'pan-y',
        background: 'radial-gradient(ellipse at 50% 44%, #403124 0%, #241b14 48%, #17120e 100%)',
        color: '#f8f2e7',
      }}
    >
      <Canvas
        style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', background: 'transparent', zIndex: 0 }}
        dpr={window.matchMedia('(max-width: 760px)').matches ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 0, 12], fov: 45 }}
        gl={{ antialias: !window.matchMedia('(max-width: 760px)').matches, alpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' }}
        fallback={<div className="cinematic-canvas-empty" aria-hidden="true" />}
        onCreated={({ gl }) => gl.setClearColor('#241b14', 0)}
      >
        {/* Space particles - always present but fade */}
        <group name="spaceParticles">
          <SpaceParticles />
        </group>

        <group name="ambala" position={[0, 0, 0]} visible={scrollProgress >= 0.46 && scrollProgress < 0.64}>
          <AmbalaMap />
        </group>

        <group name="schoolGate" position={[0, 0, 0]} visible={scrollProgress >= 0.64 && scrollProgress < 0.79}>
          <SchoolGate />
        </group>

        <group name="student" position={[0, 0, 0]} visible={scrollProgress >= 0.79 && scrollProgress < 0.90}>
          <SilhouetteStudent />
        </group>

        <group name="lab" position={[0, 0, 0]} visible={scrollProgress >= 0.90}>
          <FuturisticLab />
        </group>

        {/* Camera controller and scene manager */}
        <CinematicCamera progress={scrollProgress} onComplete={finishIntro} />

        {/* Ambient lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} />
        <directionalLight position={[-5, 5, -5]} intensity={0.5} />
      </Canvas>

      <CinematicMapGraphic progress={scrollProgress} />
      {/* Kinetic Typography Overlay */}
      <CinematicPlacePhoto progress={scrollProgress} />
      <CinematicSceneVisual progress={scrollProgress} />

      {/* Progress indicator */}
      <div className="cinematic-progress-bar" aria-hidden="true">
        <div
          className="cinematic-progress-fill"
          style={{ width: `${scrollProgress * 100}%` }}
        />
      </div>

      {/* Scene indicator */}
      <div className="cinematic-scene-indicator" aria-hidden="true">
        {[
          { label: "INDIA", range: [0, 0.28] },
          { label: "HARYANA", range: [0.28, 0.46] },
          { label: "AMBALA", range: [0.46, 0.64] },
          { label: "SCHOOL", range: [0.64, 0.79] },
          { label: "CHEMISTRY", range: [0.79, 0.90] },
          { label: "LAB", range: [0.90, 1.0] },
        ].map((scene) => (
          <span
            key={scene.label}
            className={`scene-label ${scrollProgress >= scene.range[0] && scrollProgress <= scene.range[1] ? 'active' : ''}`}
            style={{
              opacity: scrollProgress >= scene.range[0] && scrollProgress <= scene.range[1] ? 1 : 0.3,
              transition: 'opacity 0.3s ease'
            }}
          >
            {scene.label}
          </span>
        ))}
      </div>

      <div ref={trackRef} className="cinematic-scroll-track" aria-hidden="true" style={{ height: '900svh', width: 1, pointerEvents: 'none' }} />
      <div className="cinematic-intro-controls">
        <span><i /> SCROLL TO TRAVEL</span>
        <button type="button" onClick={finishIntro}>SKIP INTRO <b>↗</b></button>
      </div>

      <style>{`
        .cinematic-progress-bar {
          position: fixed;
          bottom: 30px;
          left: 50%;
          transform: translateX(-50%);
          width: 60%;
          max-width: 400px;
          height: 3px;
          background: rgba(245, 231, 208, 0.2);
          border-radius: 2px;
          z-index: 1000;
          overflow: hidden;
          pointer-events: none;
        }
        .cinematic-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #78d9bd, #f2d38f);
          border-radius: 2px;
          transition: width 0.1s linear;
          box-shadow: 0 0 15px #78d9bd88;
        }
        .cinematic-scene-indicator {
          position: fixed;
          top: 30px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 20px;
          z-index: 1000;
          font-family: 'Inter', 'Segoe UI', sans-serif;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.15em;
          color: rgba(245, 231, 208, 0.58);
          pointer-events: none;
        }
        .scene-label {
          text-transform: uppercase;
          transition: all 0.3s ease;
        }
        .scene-label.active {
          color: #f4d99d;
          text-shadow: 0 0 20px #f4d99d66;
        }
        .cinematic-place-photo { position:fixed; z-index:2; top:50%; left:50%; width:min(76vw,1000px); height:min(65vh,640px); margin:0; overflow:hidden; border:1px solid rgba(217,201,162,.7); border-radius:18px; background:#33271e; box-shadow:0 30px 100px #100b07a8,0 0 60px #f4d99d1c; transform:translate(-50%,-46%); animation:place-photo-arrive .8s cubic-bezier(.2,.75,.2,1) both; pointer-events:none; }
        .cinematic-place-photo:after { position:absolute; inset:0; background:linear-gradient(180deg,#17120e00 55%,#17120ecc); content:""; }
        .cinematic-place-photo img { width:100%; height:100%; object-fit:cover; transform:scale(var(--photo-zoom,1)); transition:transform .25s linear; }
        .cinematic-place-photo figcaption { position:absolute; z-index:1; right:18px; bottom:16px; left:18px; color:#f4fff9; font:800 10px/1.4 Inter,sans-serif; letter-spacing:.15em; text-shadow:0 2px 8px #000; }
        .cinematic-reaction-scene,.cinematic-lab-reveal { position:fixed; z-index:2; inset:0; overflow:hidden; pointer-events:none; }
        .cinematic-reaction-scene { background:radial-gradient(ellipse at 50% 66%,#f6cc7d38,transparent 27%),linear-gradient(180deg,#35271d 0%,#64462c 53%,#94734c 54%,#765330 69%,#4c3320 70%,#201810 100%); }
        .reaction-wall-art { position:absolute; top:19%; left:8%; right:8%; display:flex; justify-content:space-between; gap:2vw; opacity:.86; }
        .reaction-wall-art span { flex:1; min-height:clamp(46px,9vh,92px); padding:9px 12px; border:3px solid #55351f; border-top:5px solid #9e3124; background:#eee2c8; box-shadow:0 8px 18px #100b0755; color:#793629; font:800 clamp(7px,.8vw,11px)/1.3 Inter,sans-serif; letter-spacing:.09em; }
        .reaction-wall-art span:nth-child(2) { flex:1.3; }
        .reaction-workbench { position:absolute; left:50%; top:54%; width:min(80vw,960px); height:28vh; min-height:145px; transform:translateX(-50%); border:4px solid #613d20; border-top:8px solid #a23225; background:linear-gradient(180deg,#c09b68 0 37%,#714522 38%); box-shadow:0 24px 70px #110b0788; }
        .reaction-workbench:before { position:absolute; top:37%; right:-3%; left:-3%; height:10px; content:""; background:#deba83; box-shadow:0 4px 7px #30201055; }
        .reaction-burner { position:absolute; left:50%; bottom:39%; width:86px; height:120px; transform:translateX(-50%); }
        .reaction-flame { position:absolute; left:50%; bottom:43px; width:45px; height:83px; transform:translateX(-50%); transform-origin:bottom; border-radius:55% 45% 48% 52% / 68% 62% 38% 32%; background:radial-gradient(ellipse at 50% 75%,#fff6a5 0 17%,#ffc331 28%,#f27c27 58%,#b8441caa 78%,transparent 80%); filter:drop-shadow(0 0 17px #ffb52e); animation:flame-flicker .22s ease-in-out infinite alternate; }
        .reaction-flame:after { position:absolute; inset:23% 28% 5%; border-radius:60%; background:#fff1a6; filter:blur(5px); content:""; animation:flame-whiten 7s ease-in-out infinite; }
        .burner-neck { position:absolute; bottom:12px; left:35px; width:16px; height:46px; border-radius:4px 4px 2px 2px; background:linear-gradient(90deg,#272522,#77746e 48%,#2a2926); box-shadow:0 2px 9px #17120d88; }
        .burner-base { position:absolute; bottom:0; left:15px; width:56px; height:13px; border-radius:50%; background:linear-gradient(#44413b,#1a1917); box-shadow:0 3px 0 #b37e38; }
        .magnesium-ribbon { position:absolute; left:calc(50% - 25px); bottom:calc(39% + 93px); z-index:1; width:7px; height:clamp(58px,11vh,105px); border-radius:3px; background:linear-gradient(90deg,#a9b5ba,#f5f4eb 45%,#9ea9aa); transform:rotate(14deg); box-shadow:0 0 7px #ffffff55; animation:ribbon-glow 7s ease-in-out infinite; }
        .reaction-dish { position:absolute; left:calc(50% + 90px); bottom:39%; width:150px; height:22px; border:2px solid #ede7d7; border-radius:0 0 50% 50%; background:linear-gradient(180deg,#dad3c1aa,#8b7b6155); box-shadow:0 5px 0 #71634e; }
        .magnesium-oxide-powder { position:absolute; left:28px; right:26px; bottom:8px; height:10px; border-radius:50%; background:radial-gradient(ellipse,#fffdf2,#e9e6d9 66%,transparent 74%); transform:scaleX(.1); transform-origin:center; animation:powder-collect 7s ease-in-out infinite; }
        .reaction-equation { position:absolute; left:50%; bottom:10px; transform:translateX(-50%); color:#f6e9d1; font:800 clamp(12px,1.6vw,19px) Inter,sans-serif; letter-spacing:.12em; text-shadow:0 2px 6px #342012; }
        .reaction-glow { position:absolute; z-index:3; left:50%; top:47%; width:min(48vw,460px); aspect-ratio:1; border-radius:50%; background:#fffbe7; opacity:0; pointer-events:none; animation:magnesium-flash 7s ease-in-out infinite; }
        .cinematic-lab-reveal { background:#c5b09a; perspective:1100px; }
        .lab-ceiling { position:absolute; inset:0 0 66%; background:linear-gradient(180deg,#c3c7c5,#b9bcba); clip-path:polygon(0 0,100% 0,100% 78%,50% 100%,0 78%); }
        .lab-wall { position:absolute; inset:16% 0 27%; background:linear-gradient(180deg,#d2bdab 0 81%,#755033 82% 87%,#b4956b 88%); box-shadow:inset 0 10px 20px #725c4a26; }
        .lab-periodic-poster { position:absolute; top:12%; left:34%; width:31%; height:58%; padding:9px; box-sizing:border-box; border:5px solid #643c22; border-top:7px solid #b43829; background:#f2e7d2; box-shadow:0 9px 18px #39291d55; color:#834234; text-align:center; font:800 clamp(7px,.8vw,11px) Inter,sans-serif; }
        .lab-periodic-poster i { position:absolute; inset:25% 8% 10%; background:linear-gradient(90deg,transparent 0 7%,#d5bd83 7% 15%,transparent 15% 20%,#93bfa7 20% 82%,transparent 82% 85%,#b59cc2 85% 95%,transparent 95%),repeating-linear-gradient(0deg,transparent 0 11%,#f1e8d7 11% 14%); opacity:.94; }
        .lab-notes-poster { position:absolute; top:22%; left:8%; width:19%; height:41%; padding:10px; box-sizing:border-box; border:4px solid #68452c; border-top:6px solid #b43829; background:#f0e5d2; box-shadow:0 8px 15px #38291b44; color:#8e4436; font:800 clamp(7px,.75vw,10px) Inter,sans-serif; }
        .lab-notes-poster:nth-of-type(3) { left:29%; }
        .lab-notes-poster:nth-of-type(4) { left:auto; right:8%; }
        .lab-notes-poster:nth-of-type(5) { left:auto; right:29%; }
        .lab-notes-poster i { display:block; width:80%; height:4px; margin-top:10px; background:#c76a51; opacity:.55; }
        .lab-window { position:absolute; top:20%; right:2%; width:12%; height:57%; border:7px solid #704b2d; background:linear-gradient(135deg,#c9ded7,#8caeab); box-shadow:inset 0 0 0 4px #eedcc1; }
        .lab-back-counter { position:absolute; z-index:1; left:6%; right:7%; top:60%; height:8%; display:flex; align-items:flex-end; gap:15px; padding:0 8%; background:#bd976a; border-top:5px solid #e0c292; box-shadow:0 8px 18px #38251a4c; }
        .lab-back-counter i { width:clamp(24px,4vw,54px); height:65%; border:2px solid #d5e1dd; border-bottom:5px solid #8caeaa; border-radius:7px 7px 13px 13px; background:linear-gradient(180deg,#f0f4e7aa 35%,#81c6b499 36%); }
        .lab-main-bench { position:absolute; z-index:2; left:-3%; right:-3%; top:69%; height:18%; display:grid; place-items:center; border-top:9px solid #d7b481; background:linear-gradient(180deg,#82502c,#643c22); box-shadow:0 -8px 22px #3e291e55; color:#d84e3c; font:700 clamp(10px,1.5vw,18px) Inter,sans-serif; letter-spacing:.22em; }
        .lab-main-bench:after { position:absolute; top:100%; right:9%; left:9%; height:3vh; content:""; background:linear-gradient(180deg,#3c281d,#211812); transform:perspective(160px) rotateX(-5deg); transform-origin:top; }
        .lab-floor { position:absolute; inset:87% 0 0; background-color:#e1ddd3; background-image:linear-gradient(0deg,transparent 95%,#b6aea2 96%),linear-gradient(90deg,transparent 95%,#b6aea2 96%); background-size:74px 42px; }
        @keyframes flame-flicker { from { transform:translateX(-50%) scaleX(.9) rotate(-2deg); } to { transform:translateX(-50%) scaleX(1.08) rotate(2deg); } }
        @keyframes flame-whiten { 0%,42% { opacity:.38; } 53%,73% { opacity:1; filter:blur(2px); } 82%,100% { opacity:.08; } }
        @keyframes ribbon-glow { 0%,43% { filter:brightness(1); } 50%,71% { filter:brightness(2.6) drop-shadow(0 0 10px white); opacity:.94; } 82%,100% { opacity:.2; } }
        @keyframes powder-collect { 0%,64% { transform:scaleX(.08); opacity:.25; } 84%,100% { transform:scaleX(1); opacity:1; } }
        @keyframes magnesium-flash { 0%,48%,81%,100% { opacity:0; } 52%,57% { opacity:.88; } 60%,75% { opacity:.08; } }
        .cinematic-map-graphic { position:fixed; z-index:1; inset:0; display:flex; align-items:center; justify-content:center; gap:clamp(20px,4vw,64px); padding:72px 4vw 106px; box-sizing:border-box; pointer-events:none; animation:map-arrive .75s ease both; }
        .cinematic-map-art { position:relative; flex:0 1 min(50vw,620px); min-width:0; display:grid; justify-items:center; transform:translateX(-2vw); }
        .cinematic-map-art svg { display:block; width:min(48vw,590px); height:min(68vh,680px); overflow:visible; filter:drop-shadow(0 18px 32px #100d0755); }
        .cinematic-map-graphic .map-land { fill:#9b795766; stroke:#f0d8a3; stroke-width:1.7; vector-effect:non-scaling-stroke; }
        .cinematic-map-graphic .map-route { fill:none; stroke:#78d9bd; stroke-width:1.2; stroke-dasharray:3 2; vector-effect:non-scaling-stroke; }
        .cinematic-map-graphic .map-pin { fill:#f5d890; stroke:#fff3ce; stroke-width:1.2; vector-effect:non-scaling-stroke; }
        .cinematic-map-graphic .map-pulse { fill:none; stroke:#f5d890; stroke-width:.7; opacity:.8; animation:map-pulse 1.8s ease-out infinite; vector-effect:non-scaling-stroke; }
        .cinematic-map-graphic .map-city circle { fill:#f7e7bf; stroke:#5bc6a7; stroke-width:.8; }
        .cinematic-map-graphic .map-city text,.cinematic-map-graphic .map-ambala text { fill:#fff7e8; font:700 5.6px Inter,'Segoe UI',sans-serif; letter-spacing:.45px; paint-order:stroke; stroke:#34271e; stroke-width:1.5px; stroke-linejoin:round; }
        .cinematic-map-graphic .map-ambala circle { fill:#f5d890; stroke:#fff3ce; stroke-width:1.2; }
        .cinematic-map-graphic.map-haryana .cinematic-map-art { flex-basis:min(39vw,460px); }
        .cinematic-map-graphic.map-haryana .cinematic-map-art svg { width:min(39vw,460px); height:min(64vh,600px); }
        .map-city-label { position:absolute; bottom:-20px; padding:7px 12px; border:1px solid #d9c9a277; border-radius:99px; color:#f6edda; background:#34271de8; font:800 9px Inter,sans-serif; letter-spacing:.16em; box-shadow:0 7px 24px #0003; }
        .cinematic-education-stats { flex:0 0 min(29vw,360px); width:min(29vw,360px); min-width:250px; padding:18px; box-sizing:border-box; display:grid; grid-template-columns:1fr 1fr; gap:10px; border:1px solid #d9c9a277; border-radius:15px; color:#f5eddf; background:#33271ee8; box-shadow:0 16px 50px #100b0755; backdrop-filter:blur(14px); }
        .cinematic-education-stats .stats-kicker,.cinematic-education-stats>a,.cinematic-education-stats .stats-note { grid-column:1/-1; }
        .cinematic-education-stats .stats-kicker { color:#85d4ba; font:800 8px Inter,sans-serif; letter-spacing:.13em; }
        .cinematic-education-stats div { display:grid; gap:3px; padding:8px; border-radius:9px; background:#fff1df0e; }
        .cinematic-education-stats div b { color:#f4d99d; font:800 18px Inter,sans-serif; white-space:nowrap; }
        .cinematic-education-stats div small { color:#e4d7c6; font:500 10px/1.35 Inter,sans-serif; }
        .cinematic-education-stats>a { color:#84d9c1; font:700 9px Inter,sans-serif; text-decoration:none; }
        .cinematic-education-stats .stats-note { color:#b6aa9b; font:500 8px/1.35 Inter,sans-serif; }
        .cinematic-canvas-empty { position:fixed; inset:0; pointer-events:none; }
        @keyframes map-arrive { from { opacity:0; transform:scale(.94); } to { opacity:1; transform:scale(1); } }
        @keyframes map-pulse { from { opacity:.8; transform:scale(.55); transform-origin:center; } to { opacity:0; transform:scale(2.4); transform-origin:center; } }
        @keyframes place-photo-arrive { from { opacity:0; filter:blur(7px); translate:0 15px; } to { opacity:1; filter:blur(0); translate:0 0; } }
        .cinematic-intro-controls { position: fixed; inset: auto 0 28px; z-index:1001; display:flex; align-items:center; justify-content:center; pointer-events:none; color:rgba(249,240,220,.78); font:700 10px Inter,sans-serif; letter-spacing:.2em; }
        .cinematic-intro-controls > span { display:flex; gap:9px; align-items:center; }
        .cinematic-intro-controls i { width:7px; height:7px; border-radius:50%; background:#67e5db; box-shadow:0 0 12px #67e5db; animation: hint-pulse 1.4s infinite; }
        .cinematic-intro-controls button { position:fixed; right:24px; bottom:45px; pointer-events:auto; border:1px solid rgba(131,198,171,.6); border-radius:999px; padding:11px 16px; color:#f8f2e7; background:rgba(43,32,23,.84); font:700 11px Inter,sans-serif; letter-spacing:.08em; cursor:pointer; backdrop-filter:blur(12px); }
        .cinematic-intro-controls button:hover { background:rgba(85,107,76,.9); transform:translateY(-2px); }
        @keyframes hint-pulse { 50% { opacity:.35; transform:scale(.75); } }
        @media (max-width:760px) {
          .cinematic-scene-indicator { top:16px; gap:8px; width:100%; justify-content:center; font-size:7px; letter-spacing:.08em; }
          .cinematic-scene-indicator .scene-label:nth-child(even) { display:none; }
          .cinematic-progress-bar { bottom:16px; width:42%; left:28%; }
          .cinematic-intro-controls { bottom:17px; justify-content:flex-start; padding-left:18px; font-size:8px; }
          .cinematic-intro-controls button { right:14px; bottom:30px; padding:9px 12px; font-size:9px; }
          .cinematic-place-photo { top:50%; width:92vw; height:58vh; border-radius:13px; }
          .cinematic-place-photo figcaption { right:12px; bottom:12px; left:12px; font-size:8px; }
          .cinematic-map-graphic { align-items:flex-start; justify-content:center; flex-direction:column; gap:8px; padding:76px 14px 86px; }
          .cinematic-map-art,.cinematic-map-graphic.map-haryana .cinematic-map-art { flex:1 1 auto; width:100%; transform:none; min-height:0; }
          .cinematic-map-art svg,.cinematic-map-graphic.map-haryana .cinematic-map-art svg { width:min(56vw,310px); height:min(45vh,350px); }
          .map-city-label { bottom:-14px; font-size:8px; }
          .cinematic-education-stats { align-self:flex-end; flex:0 0 auto; width:min(58vw,290px); min-width:0; padding:9px; gap:5px; border-radius:12px; }
          .cinematic-education-stats div { padding:6px; }
          .cinematic-education-stats div b { font-size:13px; }
          .cinematic-education-stats div small { font-size:8px; }
          .cinematic-education-stats .stats-kicker { font-size:7px; }
          .cinematic-education-stats .stats-note { font-size:7px; }
          .cinematic-education-stats>a { font-size:8px; }
          .reaction-wall-art { top:17%; left:4%; right:4%; }
          .reaction-workbench { width:92vw; height:27vh; }
          .reaction-dish { left:calc(50% + 61px); width:110px; }
          .lab-notes-poster { left:3%; width:18%; padding:5px; }
          .lab-notes-poster:nth-of-type(3) { left:24%; }
          .lab-notes-poster:nth-of-type(4) { right:3%; }
          .lab-notes-poster:nth-of-type(5) { right:24%; }
          .lab-periodic-poster { left:36%; width:28%; padding:6px; }
          .lab-window { right:0; width:10%; border-width:4px; }
        }
        @media (max-width:920px) and (min-width:761px) {
          .cinematic-map-graphic { gap:16px; padding-inline:18px; }
          .cinematic-map-art { flex-basis:48vw; transform:translateX(-3vw); }
          .cinematic-map-art svg { width:48vw; height:58vh; }
          .cinematic-map-graphic.map-haryana .cinematic-map-art,.cinematic-map-graphic.map-haryana .cinematic-map-art svg { width:39vw; flex-basis:39vw; }
          .cinematic-education-stats { flex-basis:29vw; width:29vw; min-width:225px; padding:12px; gap:7px; }
          .cinematic-education-stats div b { font-size:15px; }
          .cinematic-education-stats div small { font-size:8px; }
        }
        @media (prefers-reduced-motion: reduce) { .cinematic-intro-controls i,.cinematic-place-photo { animation:none; } }
        .cinematic-title {
          font-size: clamp(28px, 5vw, 56px);
          color: #f8f2e7;
          line-height: 1.1;
        }
        .cinematic-subtitle {
          font-size: clamp(18px, 3vw, 32px);
          color: #7de3d2;
          letter-spacing: 0.15em;
        }
        .cinematic-location {
          font-size: clamp(20px, 3.5vw, 40px);
          color: #f4d99d;
          letter-spacing: 0.1em;
        }
        .cinematic-school {
          font-size: clamp(16px, 2.5vw, 28px);
          color: #d7bc85;
          letter-spacing: 0.08em;
        }
        .cinematic-tagline {
          font-size: clamp(22px, 4vw, 44px);
          color: #67e5db;
          letter-spacing: 0.08em;
        }
        .cinematic-brand {
          font-size: clamp(32px, 6vw, 72px);
          color: #f0f8f8;
          letter-spacing: 0.02em;
          background: linear-gradient(100deg, #9df1e1, #67d8de 54%, #96a9ff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>
    </div>
  );
}
