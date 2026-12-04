import { useRef, useEffect, useState, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ALMIRAH_CATEGORIES, getAlmirahForChemical, getShelfForChemical } from '../../data/storageConfig';

const ALMIRAH_POSITIONS = [
  { index: 0, position: [-6, 0, -4], rotation: Math.PI / 2, label: 'ACIDS' },
  { index: 1, position: [-6, 0, 0], rotation: Math.PI / 2, label: 'BASES' },
  { index: 2, position: [-6, 0, 4], rotation: Math.PI / 2, label: 'SALTS' },
  { index: 3, position: [6, 0, -4], rotation: -Math.PI / 2, label: 'INDICATORS' },
  { index: 4, position: [6, 0, 0], rotation: -Math.PI / 2, label: 'ORGANICS' },
  { index: 5, position: [6, 0, 4], rotation: -Math.PI / 2, label: 'ELEMENTS & GASES' },
];

const ALMIRAH_COLORS = {
  'ACIDS': '#e53e3e',
  'BASES': '#3182ce',
  'SALTS': '#38a169',
  'INDICATORS': '#d69e2e',
  'ORGANICS': '#805ad5',
  'ELEMENTS & GASES': '#dd6b20',
};

const SHELF_LEVELS = 4;
const SHELF_HEIGHT = 0.4;
const SHELF_DEPTH = 0.8;
const SHELF_WIDTH = 1.8;
const BOTTLES_PER_SHELF = 6;

export default function StorageRoom({
  chemicals,
  requiredChemicals = [],
  onChemicalSelect,
  onExit,
  highlightedCategory,
  isOpen = true,
}) {
  const { scene, camera } = useThree();
  const roomRef = useRef();
  const almirahRefs = useRef({});
  const bottleRefs = useRef({});
  const [hoveredBottle, setHoveredBottle] = useState(null);
  const [selectedBottle, setSelectedBottle] = useState(null);
  const [doorStates, setDoorStates] = useState({});
  const raycastRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());

  // Initialize door states
  useEffect(() => {
    const initial = {};
    ALMIRAH_POSITIONS.forEach((a) => {
      initial[a.label] = { left: 0, right: 0, targetLeft: 0, targetRight: 0 };
    });
    setDoorStates(initial);
  }, []);

  // Animate doors
  useFrame(({ clock }) => {
    const delta = clock.getDelta();
    setDoorStates((prev) => {
      const next = { ...prev };
      let changed = false;
      Object.keys(next).forEach((label) => {
        const state = next[label];
        if (Math.abs(state.left - state.targetLeft) > 0.01) {
          state.left += (state.targetLeft - state.left) * delta * 8;
          changed = true;
        }
        if (Math.abs(state.right - state.targetRight) > 0.01) {
          state.right += (state.targetRight - state.right) * delta * 8;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  });

  const toggleAlmirahDoors = (label, open) => {
    setDoorStates((prev) => ({
      ...prev,
      [label]: {
        ...prev[label],
        targetLeft: open ? -Math.PI / 2 : 0,
        targetRight: open ? Math.PI / 2 : 0,
      },
    }));
  };

  const handleMouseMove = (event) => {
    const rect = event.target.getBoundingClientRect();
    mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  };

  useEffect(() => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.addEventListener('mousemove', handleMouseMove);
      return () => canvas.removeEventListener('mousemove', handleMouseMove);
    }
  }, []);

  // Raycast for bottle hover/selection
  useFrame(() => {
    if (!camera) return;
    raycastRef.current.setFromCamera(mouseRef.current, camera);
    const bottleMeshes = Object.values(bottleRefs.current).flat();
    const intersects = raycastRef.current.intersectObjects(bottleMeshes, true);

    if (intersects.length > 0) {
      const bottle = intersects[0].object.userData.bottleData;
      if (bottle && bottle !== hoveredBottle) {
        setHoveredBottle(bottle);
      }
    } else if (hoveredBottle) {
      setHoveredBottle(null);
    }
  });

  const handleBottleClick = (bottleData) => {
    if (onChemicalSelect) {
      onChemicalSelect(bottleData);
    }
    setSelectedBottle(bottleData);
  };

  // Generate bottles for each almirah based on chemicals
  const almirahBottles = useMemo(() => {
    const bottles = {};
    ALMIRAH_POSITIONS.forEach((almirah) => {
      const categoryChemicals = Object.values(chemicals).filter(
        (chem) => getAlmirahForChemical(chem) === almirah.label
      );
      bottles[almirah.label] = categoryChemicals.slice(0, SHELF_LEVELS * BOTTLES_PER_SHELF);
    });
    return bottles;
  }, [chemicals]);

  if (!isOpen) return null;

  return (
    <group ref={roomRef} name="storage-room">
      {/* Room boundaries - walls, floor, ceiling */}
      <mesh name="floor" position={[0, -2.5, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.8} metalness={0.1} />
      </mesh>

      <mesh name="ceiling" position={[0, 5.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#0f0f1a" roughness={0.9} metalness={0} />
      </mesh>

      {/* Back wall */}
      <mesh name="back-wall" position={[0, 1.5, -10]} receiveShadow>
        <planeGeometry args={[20, 16]} />
        <meshStandardMaterial color="#16213e" roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Side walls */}
      <mesh name="left-wall" position={[-10, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[20, 16]} />
        <meshStandardMaterial color="#16213e" roughness={0.7} metalness={0.1} />
      </mesh>

      <mesh name="right-wall" position={[10, 1.5, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[20, 16]} />
        <meshStandardMaterial color="#16213e" roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Exit door on front wall */}
      <mesh name="exit-door" position={[0, 0.5, 10]} rotation={[0, Math.PI, 0]}>
        <boxGeometry args={[2, 3, 0.1]} />
        <meshStandardMaterial color="#2d3748" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh name="exit-sign" position={[0, 2.2, 10.05]}>
        <planeGeometry args={[1.5, 0.4]} />
        <meshBasicMaterial
          color="#48bb78"
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[0, 10, 0]} intensity={1.5} castShadow>
        <orthographicCamera args={[-15, 15, 15, -15, 0.1, 50]} />
      </directionalLight>

      {/* Almirah row lights */}
      {ALMIRAH_POSITIONS.map((pos) => (
        <spotLight
          key={pos.label}
          position={[pos.position[0], 4.5, pos.position[2]]}
          target={[pos.position[0], 0, pos.position[2]]}
          angle={0.3}
          penumbra={0.5}
          decay={1.5}
          intensity={2}
          castShadow
        />
      ))}

      {/* Almiahs */}
      {ALMIRAH_POSITIONS.map((almirahConfig) => (
        <Almirah
          key={almirahConfig.label}
          config={almirahConfig}
          chemicals={almirahBottles[almirahConfig.label] || []}
          requiredChemicals={requiredChemicals}
          allChemicals={chemicals}
          doorState={doorStates[almirahConfig.label]}
          onDoorToggle={toggleAlmirahDoors}
          onBottleClick={handleBottleClick}
          hoveredBottle={hoveredBottle}
          selectedBottle={selectedBottle}
          isHighlighted={highlightedCategory === almirahConfig.label}
          ref={(el) => { almirahRefs.current[almirahConfig.label] = el; }}
          bottleRefs={bottleRefs.current}
        />
      ))}

      {/* Category labels on floor */}
      {ALMIRAH_POSITIONS.map((almirahConfig) => (
        <mesh
          key={`label-${almirahConfig.label}`}
          position={[almirahConfig.position[0], -2.45, almirahConfig.position[2] + (almirahConfig.position[0] < 0 ? 2 : -2)]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[3, 0.5]} />
          <meshBasicMaterial
            color={ALMIRAH_COLORS[almirahConfig.label]}
            transparent
            opacity={0.6}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function Almirah({
  config,
  chemicals,
  requiredChemicals,
  allChemicals,
  doorState,
  onDoorToggle,
  onBottleClick,
  hoveredBottle,
  selectedBottle,
  isHighlighted,
  ref,
  bottleRefs,
}) {
  const groupRef = useRef();
  const [doorsOpen, setDoorsOpen] = useState(false);

  useEffect(() => {
    if (ref) ref.current = groupRef.current;
  }, [ref]);

  // Auto-open doors when highlighted or when chemicals are required from this almirah
  useEffect(() => {
    const hasRequired = chemicals.some((chem) =>
      requiredChemicals.some((req) => req.id === chem.id)
    );
    const shouldOpen = isHighlighted || hasRequired || doorsOpen;
    if (shouldOpen !== doorsOpen) {
      setDoorsOpen(shouldOpen);
      onDoorToggle(config.label, shouldOpen);
    }
  }, [isHighlighted, requiredChemicals, chemicals, doorsOpen, config.label, onDoorToggle]);

  const almirahColor = ALMIRAH_COLORS[config.label] || '#4a5568';
  const isRequired = chemicals.some((chem) =>
    requiredChemicals.some((req) => req.id === chem.id)
  );

  return (
    <group ref={groupRef} position={config.position} rotation={[0, config.rotation, 0]}>
      {/* Almirah frame */}
      <mesh name={`${config.label}-frame`} receiveShadow castShadow>
        <boxGeometry args={[0.3, 4, 2]} />
        <meshStandardMaterial
          color={isHighlighted ? '#ffffff' : '#2d3748'}
          roughness={0.6}
          metalness={0.2}
          emissive={isHighlighted ? almirahColor : '#000000'}
          emissiveIntensity={isHighlighted ? 0.3 : 0}
        />
      </mesh>

      {/* Shelves */}
      {Array.from({ length: SHELF_LEVELS }).map((_, shelfIndex) => (
        <mesh key={`shelf-${shelfIndex}`} position={[0, -1.5 + shelfIndex * SHELF_HEIGHT, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.25, 0.05, SHELF_DEPTH]} />
          <meshStandardMaterial color="#1a202c" roughness={0.7} metalness={0.1} />
        </mesh>
      ))}

      {/* Left door */}
      <mesh
        name={`${config.label}-door-left`}
        position={[-0.18 + doorState.left, 0, -0.5]}
        rotation={[0, doorState.left, 0]}
        castShadow
        receiveShadow
        onClick={() => setDoorsOpen(!doorsOpen)}
        onPointerOver={() => onDoorToggle(config.label, true)}
      >
        <boxGeometry args={[0.15, 3.8, 0.9]} />
        <meshStandardMaterial
          color={isRequired ? '#e53e3e' : almirahColor}
          roughness={0.4}
          metalness={0.3}
          emissive={isRequired ? '#e53e3e' : '#000000'}
          emissiveIntensity={isRequired ? 0.2 : 0}
        />
      </mesh>

      {/* Right door */}
      <mesh
        name={`${config.label}-door-right`}
        position={[0.18 + doorState.right, 0, 0.5]}
        rotation={[0, doorState.right, 0]}
        castShadow
        receiveShadow
        onClick={() => setDoorsOpen(!doorsOpen)}
        onPointerOver={() => onDoorToggle(config.label, true)}
      >
        <boxGeometry args={[0.15, 3.8, 0.9]} />
        <meshStandardMaterial
          color={isRequired ? '#e53e3e' : almirahColor}
          roughness={0.4}
          metalness={0.3}
          emissive={isRequired ? '#e53e3e' : '#000000'}
          emissiveIntensity={isRequired ? 0.2 : 0}
        />
      </mesh>

      {/* Category label on door */}
      <mesh
        name={`${config.label}-sign`}
        position={[doorsOpen ? 0 : (config.rotation > 0 ? -0.3 : 0.3), 1.8, 0]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[1.5, 0.4]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Bottles on shelves */}
      {chemicals.map((chemical, index) => {
        const shelfIndex = Math.floor(index / BOTTLES_PER_SHELF);
        const bottleIndex = index % BOTTLES_PER_SHELF;
        const x = -0.7 + bottleIndex * 0.28;
        const y = -1.3 + shelfIndex * SHELF_HEIGHT;
        const z = (Math.random() - 0.5) * 0.3;

        const isRequired = requiredChemicals.some((req) => req.id === chemical.id);
        const isHovered = hoveredBottle?.id === chemical.id;
        const isSelected = selectedBottle?.id === chemical.id;

        return (
          <Bottle
            key={chemical.id}
            chemical={chemical}
            position={[x, y, z]}
            isRequired={isRequired}
            isHovered={isHovered}
            isSelected={isSelected}
            onClick={() => onBottleClick(chemical)}
            ref={(el) => {
              if (el) {
                if (!bottleRefs[config.label]) bottleRefs[config.label] = [];
                bottleRefs[config.label].push(el);
              }
            }}
          />
        );
      })}
    </group>
  );
}

function Bottle({ chemical, position, isRequired, isHovered, isSelected, onClick, ref }) {
  const bottleRef = useRef();
  const [bobOffset, setBobOffset] = useState(0);

  useEffect(() => {
    if (ref) ref.current = bottleRef.current;
  }, [ref]);

  // Bob animation for required/hovered bottles
  useFrame(({ clock }) => {
    if (isRequired || isHovered) {
      setBobOffset(Math.sin(clock.getElapsedTime() * 3) * 0.02);
    } else {
      setBobOffset(0);
    }
  });

  const bottleColor = chemical.color || '#4a90d9';
  const liquidHeight = 0.6 + Math.random() * 0.3;
  const bottleShape = Math.random() > 0.5 ? 'round' : 'square';

  return (
    <group ref={bottleRef} position={[position[0], position[1] + bobOffset, position[2]]} onClick={onClick} name={`bottle-${chemical.id}`}>
      <mesh castShadow receiveShadow userData={{ bottleData: chemical }}>
        {bottleShape === 'round' ? (
          <>
            <cylinderGeometry args={[0.08, 0.06, 0.9, 12]} />
            <meshStandardMaterial
              color={isSelected ? '#ffffff' : bottleColor}
              transparent
              opacity={isSelected ? 0.9 : 0.7}
              roughness={0.1}
              metalness={0.1}
              transmission={0.9}
              thickness={0.1}
              emissive={isRequired ? '#ffff00' : (isHovered ? '#ffffff' : '#000000')}
              emissiveIntensity={isRequired ? 0.3 : (isHovered ? 0.1 : 0)}
            />
          </>
        ) : (
          <>
            <boxGeometry args={[0.12, 0.9, 0.12]} />
            <meshStandardMaterial
              color={isSelected ? '#ffffff' : bottleColor}
              transparent
              opacity={isSelected ? 0.9 : 0.7}
              roughness={0.1}
              metalness={0.1}
              transmission={0.9}
              thickness={0.1}
              emissive={isRequired ? '#ffff00' : (isHovered ? '#ffffff' : '#000000')}
              emissiveIntensity={isRequired ? 0.3 : (isHovered ? 0.1 : 0)}
            />
          </>
        )}
      </mesh>

      {/* Liquid inside */}
      <mesh position={[0, -0.45 + liquidHeight / 2, 0]} castShadow receiveShadow>
        {bottleShape === 'round' ? (
          <cylinderGeometry args={[0.055, 0.045, liquidHeight, 12]} />
        ) : (
          <boxGeometry args={[0.1, liquidHeight, 0.1]} />
        )}
        <meshStandardMaterial
          color={chemical.color || '#4a90d9'}
          transparent
          opacity={0.8}
          roughness={0.2}
          metalness={0}
          transmission={0.5}
          thickness={0.05}
        />
      </mesh>

      {/* Cork/stopper */}
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.04, 0.035, 0.1, 8]} />
        <meshStandardMaterial color="#8b4513" roughness={0.8} metalness={0} />
      </mesh>

      {/* Label */}
      <mesh position={[0, 0, 0.09]} rotation={[0, 0, 0]}>
        <planeGeometry args={[0.15, 0.3]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Highlight ring for required bottles */}
      {isRequired && (
        <mesh position={[0, -1.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.12, 0.18, 16]} />
          <meshBasicMaterial
            color="#ffff00"
            transparent
            opacity={0.5 + Math.sin(performance.now() / 200) * 0.3}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Selection outline */}
      {isSelected && (
        <mesh scale={1.15}>
          {bottleShape === 'round' ? (
            <cylinderGeometry args={[0.09, 0.07, 0.95, 12]} />
          ) : (
            <boxGeometry args={[0.14, 1.0, 0.14]} />
          )}
          <meshBasicMaterial
            color="#67e5db"
            transparent
            opacity={0.3}
            side={THREE.BackSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}
    </group>
  );
}