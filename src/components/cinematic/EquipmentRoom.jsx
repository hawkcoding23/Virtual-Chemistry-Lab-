import { useRef, useEffect, useState, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { APPARATUS_CATEGORIES } from '../../data/storageConfig';

const EQUIPMENT_SECTIONS = [
  { index: 0, position: [-8, 0, -3], rotation: Math.PI / 2, label: 'GLASSWARE', category: 'glassware' },
  { index: 1, position: [-8, 0, 3], rotation: Math.PI / 2, label: 'HEATING', category: 'heating' },
  { index: 2, position: [8, 0, -3], rotation: -Math.PI / 2, label: 'TOOLS', category: 'tools' },
  { index: 3, position: [8, 0, 3], rotation: -Math.PI / 2, label: 'SAFETY', category: 'safety' },
];

const SECTION_COLORS = {
  'GLASSWARE': '#4a90d9',
  'HEATING': '#e53e3e',
  'TOOLS': '#38a169',
  'SAFETY': '#d69e2e',
};

const SHELF_LEVELS = 3;
const SHELF_HEIGHT = 0.5;
const SHELF_DEPTH = 0.6;
const SHELF_WIDTH = 2.0;
const ITEMS_PER_SHELF = 5;

export { getApparatusColor, getApparatusCategory, getApparatusModel };

export default function EquipmentRoom({
  apparatus,
  requiredApparatus = [],
  onApparatusSelect,
  onExit,
  highlightedCategory,
  isOpen = true,
}) {
  const { scene, camera } = useThree();
  const roomRef = useRef();
  const sectionRefs = useRef({});
  const itemRefs = useRef({});
  const [hoveredItem, setHoveredItem] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const raycastRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());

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

  // Raycast for item hover/selection
  useFrame(() => {
    if (!camera) return;
    raycastRef.current.setFromCamera(mouseRef.current, camera);
    const itemMeshes = Object.values(itemRefs.current).flat();
    const intersects = raycastRef.current.intersectObjects(itemMeshes, true);

    if (intersects.length > 0) {
      const item = intersects[0].object.userData.itemData;
      if (item && item !== hoveredItem) {
        setHoveredItem(item);
      }
    } else if (hoveredItem) {
      setHoveredItem(null);
    }
  });

  const handleItemClick = (itemData) => {
    if (onApparatusSelect) {
      onApparatusSelect(itemData);
    }
    setSelectedItem(itemData);
  };

  // Generate items for each section based on apparatus list
  const sectionItems = useMemo(() => {
    const items = {};
    EQUIPMENT_SECTIONS.forEach((section) => {
      // Filter apparatus by category
      const categoryApparatus = apparatus.filter((app) => {
        const appCategory = getApparatusCategory(app.id);
        return appCategory === section.category;
      });
      items[section.label] = categoryApparatus.slice(0, SHELF_LEVELS * ITEMS_PER_SHELF);
    });
    return items;
  }, [apparatus]);

  if (!isOpen) return null;

  return (
    <group ref={roomRef} name="equipment-room">
      {/* Room boundaries - walls, floor, ceiling */}
      <mesh name="floor" position={[0, -2.5, 0]} receiveShadow>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.8} metalness={0.1} />
      </mesh>

      <mesh name="ceiling" position={[0, 5.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 20]} />
        <meshStandardMaterial color="#0f0f1a" roughness={0.9} metalness={0} />
      </mesh>

      {/* Back wall */}
      <mesh name="back-wall" position={[0, 1.5, -10]} receiveShadow>
        <planeGeometry args={[30, 16]} />
        <meshStandardMaterial color="#16213e" roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Side walls */}
      <mesh name="left-wall" position={[-15, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[20, 16]} />
        <meshStandardMaterial color="#16213e" roughness={0.7} metalness={0.1} />
      </mesh>

      <mesh name="right-wall" position={[15, 1.5, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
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
        <orthographicCamera args={[-20, 20, 15, -15, 0.1, 50]} />
      </directionalLight>

      {/* Section lights */}
      {EQUIPMENT_SECTIONS.map((pos) => (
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

      {/* Equipment Sections */}
      {EQUIPMENT_SECTIONS.map((sectionConfig) => (
        <EquipmentSection
          key={sectionConfig.label}
          config={sectionConfig}
          items={sectionItems[sectionConfig.label] || []}
          requiredApparatus={requiredApparatus}
          onItemClick={handleItemClick}
          hoveredItem={hoveredItem}
          selectedItem={selectedItem}
          isHighlighted={highlightedCategory === sectionConfig.label}
          ref={(el) => { sectionRefs.current[sectionConfig.label] = el; }}
          itemRefs={itemRefs.current}
        />
      ))}

      {/* Category labels on floor */}
      {EQUIPMENT_SECTIONS.map((sectionConfig) => (
        <mesh
          key={`label-${sectionConfig.label}`}
          position={[sectionConfig.position[0], -2.45, sectionConfig.position[2] + (sectionConfig.position[0] < 0 ? 2 : -2)]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[3, 0.5]} />
          <meshBasicMaterial
            color={SECTION_COLORS[sectionConfig.label]}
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

function EquipmentSection({
  config,
  items,
  requiredApparatus,
  onItemClick,
  hoveredItem,
  selectedItem,
  isHighlighted,
  ref,
  itemRefs,
}) {
  const groupRef = useRef();
  const sectionColor = SECTION_COLORS[config.label] || '#4a5568';
  const isRequired = items.some((item) =>
    requiredApparatus.some((req) => req.id === item.id)
  );

  useEffect(() => {
    if (ref) ref.current = groupRef.current;
  }, [ref]);

  return (
    <group ref={groupRef} position={config.position} rotation={[0, config.rotation, 0]}>
      {/* Section frame */}
      <mesh name={`${config.label}-frame`} receiveShadow castShadow>
        <boxGeometry args={[0.3, 3, 2.5]} />
        <meshStandardMaterial
          color={isHighlighted ? '#ffffff' : '#2d3748'}
          roughness={0.6}
          metalness={0.2}
          emissive={isHighlighted ? sectionColor : '#000000'}
          emissiveIntensity={isHighlighted ? 0.3 : 0}
        />
      </mesh>

      {/* Shelves */}
      {Array.from({ length: SHELF_LEVELS }).map((_, shelfIndex) => (
        <mesh key={`shelf-${shelfIndex}`} position={[0, -1 + shelfIndex * SHELF_HEIGHT, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.25, 0.05, SHELF_DEPTH]} />
          <meshStandardMaterial color="#1a202c" roughness={0.7} metalness={0.1} />
        </mesh>
      ))}

      {/* Category label on frame */}
      <mesh
        name={`${config.label}-sign`}
        position={[config.rotation > 0 ? -0.3 : 0.3, 1.3, 0]}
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

      {/* Items on shelves */}
      {items.map((item, index) => {
        const shelfIndex = Math.floor(index / ITEMS_PER_SHELF);
        const itemIndex = index % ITEMS_PER_SHELF;
        const x = -0.8 + itemIndex * 0.4;
        const y = -0.8 + shelfIndex * SHELF_HEIGHT;
        const z = (Math.random() - 0.5) * 0.2;

        const isRequiredItem = requiredApparatus.some((req) => req.id === item.id);
        const isHovered = hoveredItem?.id === item.id;
        const isSelected = selectedItem?.id === item.id;

        return (
          <ApparatusItem
            key={item.id}
            item={item}
            position={[x, y, z]}
            isRequired={isRequiredItem}
            isHovered={isHovered}
            isSelected={isSelected}
            onClick={() => onItemClick(item)}
            ref={(el) => {
              if (el) {
                if (!itemRefs[config.label]) itemRefs[config.label] = [];
                itemRefs[config.label].push(el);
              }
            }}
          />
        );
      })}
    </group>
  );
}

function ApparatusItem({ item, position, isRequired, isHovered, isSelected, onClick, ref }) {
  const itemRef = useRef();
  const [bobOffset, setBobOffset] = useState(0);

  useEffect(() => {
    if (ref) ref.current = itemRef.current;
  }, [ref]);

  // Bob animation for required/hovered items
  useFrame(({ clock }) => {
    if (isRequired || isHovered) {
      setBobOffset(Math.sin(clock.getElapsedTime() * 3) * 0.02);
    } else {
      setBobOffset(0);
    }
  });

  const itemColor = getApparatusColor(item.id);
  const itemModel = getApparatusModel(item.id);

  return (
    <group ref={itemRef} position={[position[0], position[1] + bobOffset, position[2]]} onClick={onClick} name={`item-${item.id}`}>
      {/* 3D Model based on apparatus type */}
      <mesh castShadow receiveShadow userData={{ itemData: item }}>
        {itemModel.geometry}
        <meshStandardMaterial
          color={isSelected ? '#ffffff' : itemColor}
          transparent
          opacity={isSelected ? 0.9 : 0.8}
          roughness={itemModel.roughness ?? 0.3}
          metalness={itemModel.metalness ?? 0.1}
          transmission={itemModel.transmission ?? 0}
          thickness={itemModel.thickness ?? 0}
          emissive={isRequired ? '#ffff00' : (isHovered ? '#ffffff' : '#000000')}
          emissiveIntensity={isRequired ? 0.3 : (isHovered ? 0.1 : 0)}
        />
      </mesh>

      {/* Highlight ring for required items */}
      {isRequired && (
        <mesh position={[0, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.2, 0.3, 16]} />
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
        <mesh scale={1.2}>
          {itemModel.geometry}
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

// Helper functions for apparatus models and colors
function getApparatusModel(appId) {
  const models = {
    // Glassware
    'beaker': { geometry: <cylinderGeometry args={[0.15, 0.12, 0.3, 12]} />, roughness: 0.1, metalness: 0.05, transmission: 0.9, thickness: 0.05 },
    'test-tube': { geometry: <cylinderGeometry args={[0.06, 0.05, 0.35, 12]} />, roughness: 0.1, metalness: 0.05, transmission: 0.9, thickness: 0.03 },
    'flask': { geometry: <group><sphereGeometry args={[0.12, 16, 16, 0, Math.PI, 0, Math.PI / 2]} /><cylinderGeometry args={[0.04, 0.03, 0.15, 12]} position={[0, 0.2, 0]} /></group>, roughness: 0.1, metalness: 0.05, transmission: 0.9, thickness: 0.05 },
    'cylinder': { geometry: <cylinderGeometry args={[0.05, 0.05, 0.4, 12]} />, roughness: 0.1, metalness: 0.05, transmission: 0.9, thickness: 0.03 },
    'bottle': { geometry: <cylinderGeometry args={[0.08, 0.06, 0.3, 12]} />, roughness: 0.1, metalness: 0.05, transmission: 0.9, thickness: 0.05 },
    'pipette': { geometry: <cylinderGeometry args={[0.02, 0.015, 0.5, 8]} />, roughness: 0.1, metalness: 0.05, transmission: 0.9, thickness: 0.02 },
    'burette': { geometry: <cylinderGeometry args={[0.03, 0.025, 0.6, 8]} />, roughness: 0.1, metalness: 0.05, transmission: 0.9, thickness: 0.02 },
    'funnel': { geometry: <coneGeometry args={[0.1, 0.15, 8]} />, roughness: 0.1, metalness: 0.05, transmission: 0.9, thickness: 0.03 },
    'rod': { geometry: <cylinderGeometry args={[0.015, 0.015, 0.4, 8]} />, roughness: 0.2, metalness: 0.5, color: '#c0c0c0' },
    'watch-glass': { geometry: <cylinderGeometry args={[0.12, 0.12, 0.03, 16]} />, roughness: 0.1, metalness: 0.05, transmission: 0.9, thickness: 0.02 },
    'dish': { geometry: <cylinderGeometry args={[0.15, 0.15, 0.05, 16]} />, roughness: 0.1, metalness: 0.05, transmission: 0.9, thickness: 0.03 },
    'crucible': { geometry: <cylinderGeometry args={[0.08, 0.07, 0.1, 12]} />, roughness: 0.5, metalness: 0.2, color: '#8b7355' },
    'mortar': { geometry: <cylinderGeometry args={[0.12, 0.1, 0.1, 12]} />, roughness: 0.5, metalness: 0.2, color: '#8b7355' },
    'petri': { geometry: <cylinderGeometry args={[0.12, 0.12, 0.03, 16]} />, roughness: 0.1, metalness: 0.05, transmission: 0.9, thickness: 0.02 },
    'dropper': { geometry: <group><cylinderGeometry args={[0.015, 0.01, 0.2, 8]} /><sphereGeometry args={[0.025, 8, 8]} position={[0, -0.12, 0]} /></group>, roughness: 0.1, metalness: 0.05, transmission: 0.9, thickness: 0.02 },
    'wash-bottle': { geometry: <group><cylinderGeometry args={[0.06, 0.05, 0.2, 12]} /><cylinderGeometry args={[0.015, 0.01, 0.15, 8]} position={[0.05, 0.15, 0]} rotation={[0, 0, -Math.PI/4]} /></group>, roughness: 0.3, metalness: 0, color: '#4a90d9' },

    // Heating
    'burner': { geometry: <group><cylinderGeometry args={[0.08, 0.06, 0.15, 12]} /><cylinderGeometry args={[0.04, 0.03, 0.1, 8]} position={[0, 0.15, 0]} /></group>, roughness: 0.3, metalness: 0.7, color: '#c0c0c0' },
    'lamp': { geometry: <group><cylinderGeometry args={[0.08, 0.06, 0.15, 12]} /><cylinderGeometry args={[0.04, 0.03, 0.1, 8]} position={[0, 0.15, 0]} /></group>, roughness: 0.3, metalness: 0.7, color: '#c0c0c0' },
    'tripod': { geometry: <group><cylinderGeometry args={[0.015, 0.015, 0.4, 8]} position={[0.1, 0, 0]} /><cylinderGeometry args={[0.015, 0.015, 0.4, 8]} position={[-0.1, 0, 0.087]} /><cylinderGeometry args={[0.015, 0.015, 0.4, 8]} position={[-0.1, 0, -0.087]} /><cylinderGeometry args={[0.25, 0.25, 0.02, 16]} position={[0, 0.2, 0]} /></group>, roughness: 0.3, metalness: 0.7, color: '#c0c0c0' },
    'gauze': { geometry: <cylinderGeometry args={[0.15, 0.15, 0.01, 16]} />, roughness: 0.3, metalness: 0.8, color: '#888888' },
    'mat': { geometry: <boxGeometry args={[0.3, 0.02, 0.3]} />, roughness: 0.8, metalness: 0, color: '#4a4a4a' },
    'holder': { geometry: <cylinderGeometry args={[0.03, 0.025, 0.3, 8]} />, roughness: 0.3, metalness: 0.7, color: '#c0c0c0' },
    'tongs': { geometry: <group><cylinderGeometry args={[0.01, 0.01, 0.3, 8]} rotation={[0, 0, Math.PI/6]} /><cylinderGeometry args={[0.01, 0.01, 0.3, 8]} rotation={[0, 0, -Math.PI/6]} /></group>, roughness: 0.3, metalness: 0.7, color: '#c0c0c0' },
    'clamp': { geometry: <group><cylinderGeometry args={[0.02, 0.02, 0.2, 8]} /><cylinderGeometry args={[0.04, 0.03, 0.05, 8]} position={[0, 0.1, 0]} /></group>, roughness: 0.3, metalness: 0.7, color: '#c0c0c0' },
    'stand': { geometry: <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />, roughness: 0.3, metalness: 0.7, color: '#c0c0c0' },
    'boss': { geometry: <cylinderGeometry args={[0.03, 0.025, 0.05, 8]} />, roughness: 0.3, metalness: 0.7, color: '#c0c0c0' },
    'lighter': { geometry: <group><cylinderGeometry args={[0.015, 0.01, 0.1, 8]} /><cylinderGeometry args={[0.008, 0.008, 0.05, 6]} position={[0, 0.07, 0]} /></group>, roughness: 0.3, metalness: 0.5, color: '#888888' },

    // Tools
    'tweezers': { geometry: <group><cylinderGeometry args={[0.008, 0.008, 0.2, 6]} rotation={[0, 0, Math.PI/8]} /><cylinderGeometry args={[0.008, 0.008, 0.2, 6]} rotation={[0, 0, -Math.PI/8]} /></group>, roughness: 0.3, metalness: 0.7, color: '#c0c0c0' },
    'forceps': { geometry: <group><cylinderGeometry args={[0.008, 0.008, 0.18, 6]} rotation={[0, 0, Math.PI/10]} /><cylinderGeometry args={[0.008, 0.008, 0.18, 6]} rotation={[0, 0, -Math.PI/10]} /></group>, roughness: 0.3, metalness: 0.7, color: '#c0c0c0' },
    'spatula': { geometry: <group><cylinderGeometry args={[0.006, 0.006, 0.25, 6]} /><boxGeometry args={[0.03, 0.005, 0.05]} position={[0, -0.12, 0]} /></group>, roughness: 0.3, metalness: 0.7, color: '#c0c0c0' },
    'scoopula': { geometry: <group><cylinderGeometry args={[0.006, 0.006, 0.25, 6]} /><boxGeometry args={[0.04, 0.005, 0.06]} position={[0, -0.12, 0]} /></group>, roughness: 0.3, metalness: 0.7, color: '#c0c0c0' },
    'thermometer': { geometry: <group><cylinderGeometry args={[0.012, 0.008, 0.3, 8]} /><sphereGeometry args={[0.012, 6, 6]} position={[0, -0.15, 0]} /></group>, roughness: 0.1, metalness: 0.1, transmission: 0.9, thickness: 0.02, color: '#4a90d9' },
    'balance': { geometry: <group><boxGeometry args={[0.2, 0.05, 0.15]} /><boxGeometry args={[0.02, 0.2, 0.02]} position={[0, 0.1, 0]} /><boxGeometry args={[0.12, 0.02, 0.08]} position={[-0.09, 0.2, 0]} /><boxGeometry args={[0.12, 0.02, 0.08]} position={[0.09, 0.2, 0]} /></group>, roughness: 0.3, metalness: 0.5, color: '#888888' },
    'timer': { geometry: <group><cylinderGeometry args={[0.06, 0.06, 0.04, 16]} /><cylinderGeometry args={[0.01, 0.01, 0.05, 8]} position={[0, 0.04, 0.05]} /></group>, roughness: 0.3, metalness: 0.5, color: '#333333' },
    'stopwatch': { geometry: <group><cylinderGeometry args={[0.04, 0.04, 0.03, 16]} /><cylinderGeometry args={[0.01, 0.01, 0.03, 8]} position={[0, 0.03, 0.04]} /></group>, roughness: 0.3, metalness: 0.5, color: '#333333' },
    'meter': { geometry: <boxGeometry args={[0.15, 0.05, 0.05]} />, roughness: 0.3, metalness: 0.5, color: '#333333' },

    // Safety
    'hood': { geometry: <boxGeometry args={[0.5, 0.6, 0.4]} />, roughness: 0.5, metalness: 0.3, color: '#4a4a4a' },
    'eyewash': { geometry: <group><cylinderGeometry args={[0.03, 0.03, 0.2, 8]} /><cylinderGeometry args={[0.02, 0.02, 0.05, 8]} position={[0, 0.12, 0]} /></group>, roughness: 0.3, metalness: 0.5, color: '#48bb78' },
    'shower': { geometry: <group><cylinderGeometry args={[0.04, 0.04, 0.5, 8]} /><sphereGeometry args={[0.08, 8, 8]} position={[0, 0.25, 0]} /></group>, roughness: 0.3, metalness: 0.5, color: '#48bb78' },
    'extinguisher': { geometry: <group><cylinderGeometry args={[0.06, 0.06, 0.3, 12]} /><cylinderGeometry args={[0.02, 0.02, 0.1, 8]} position={[0, 0.18, 0.06]} /></group>, roughness: 0.3, metalness: 0.2, color: '#e53e3e' },
    'blanket': { geometry: <boxGeometry args={[0.4, 0.01, 0.3]} />, roughness: 0.8, metalness: 0, color: '#e53e3e' },
    'goggle': { geometry: <group><torusGeometry args={[0.04, 0.01, 8, 16]} /><torusGeometry args={[0.04, 0.01, 8, 16]} position={[0.08, 0, 0]} /><cylinderGeometry args={[0.005, 0.005, 0.08, 6]} position={[0.04, 0, 0.04]} /></group>, roughness: 0.1, metalness: 0.1, transmission: 0.8, thickness: 0.02, color: '#4a90d9' },
    'coat': { geometry: <group><boxGeometry args={[0.15, 0.2, 0.05]} /><boxGeometry args={[0.05, 0.15, 0.03]} position={[-0.1, 0.05, 0]} /><boxGeometry args={[0.05, 0.15, 0.03]} position={[0.1, 0.05, 0]} /></group>, roughness: 0.8, metalness: 0, color: '#ffffff' },
    'glove': { geometry: <group><sphereGeometry args={[0.03, 6, 6]} /><cylinderGeometry args={[0.02, 0.015, 0.08, 8]} position={[0, -0.05, 0]} /></group>, roughness: 0.6, metalness: 0, color: '#ffffff' },
    'shield': { geometry: <boxGeometry args={[0.3, 0.25, 0.02]} />, roughness: 0.1, metalness: 0.1, transmission: 0.8, thickness: 0.02, color: '#4a90d9' },
    'spill-kit': { geometry: <boxGeometry args={[0.2, 0.1, 0.15]} />, roughness: 0.5, metalness: 0, color: '#ffcc00' },
    'waste': { geometry: <cylinderGeometry args={[0.1, 0.1, 0.3, 12]} />, roughness: 0.5, metalness: 0, color: '#8b4513' },
  };

  // Try to match the apparatus ID
  for (const [key, model] of Object.entries(models)) {
    if (appId.includes(key)) {
      return model;
    }
  }

  // Default model
  return { geometry: <boxGeometry args={[0.1, 0.1, 0.1]} />, roughness: 0.5, metalness: 0.2, color: '#888888' };
}

function getApparatusColor(appId) {
  if (appId.includes('beaker') || appId.includes('test-tube') || appId.includes('flask') ||
      appId.includes('cylinder') || appId.includes('bottle') || appId.includes('pipette') ||
      appId.includes('burette') || appId.includes('funnel') || appId.includes('watch-glass') ||
      appId.includes('dish') || appId.includes('petri') || appId.includes('dropper') ||
      appId.includes('wash-bottle') || appId.includes('thermometer') || appId.includes('goggle') ||
      appId.includes('shield')) {
    return '#4a90d9'; // Blue for glassware
  }
  if (appId.includes('burner') || appId.includes('lamp') || appId.includes('tripod') ||
      appId.includes('gauze') || appId.includes('mat') || appId.includes('holder') ||
      appId.includes('tongs') || appId.includes('clamp') || appId.includes('stand') ||
      appId.includes('boss') || appId.includes('lighter')) {
    return '#e53e3e'; // Red for heating
  }
  if (appId.includes('tweezers') || appId.includes('forceps') || appId.includes('spatula') ||
      appId.includes('scoopula') || appId.includes('balance') || appId.includes('timer') ||
      appId.includes('stopwatch') || appId.includes('meter') || appId.includes('rod') ||
      appId.includes('crucible') || appId.includes('mortar') || appId.includes('spoon')) {
    return '#38a169'; // Green for tools
  }
  if (appId.includes('hood') || appId.includes('eyewash') || appId.includes('shower') ||
      appId.includes('extinguisher') || appId.includes('blanket') || appId.includes('coat') ||
      appId.includes('glove') || appId.includes('spill-kit') || appId.includes('waste')) {
    return '#d69e2e'; // Yellow/Orange for safety
  }
  return '#888888'; // Default gray
}

function getApparatusCategory(appId) {
  const cats = {
    'glassware': ['beaker', 'test-tube', 'flask', 'cylinder', 'bottle', 'pipette', 'burette', 'funnel', 'rod', 'watch-glass', 'dish', 'crucible', 'mortar', 'petri', 'dropper', 'wash-bottle'],
    'heating': ['burner', 'lamp', 'tripod', 'gauze', 'mat', 'holder', 'tongs', 'clamp', 'stand', 'boss', 'lighter'],
    'tools': ['tweezers', 'forceps', 'spatula', 'scoopula', 'thermometer', 'balance', 'timer', 'stopwatch', 'meter'],
    'safety': ['hood', 'eyewash', 'shower', 'extinguisher', 'blanket', 'goggle', 'coat', 'glove', 'shield', 'spill-kit', 'waste'],
    'furniture': ['bench', 'cabinet', 'rack', 'drawer', 'sink', 'tap', 'stool', 'chair', 'door', 'window', 'light'],
  };
  for (const [cat, keywords] of Object.entries(cats)) {
    if (keywords.some(k => appId.includes(k))) return cat;
  }
  return 'glassware';
}
