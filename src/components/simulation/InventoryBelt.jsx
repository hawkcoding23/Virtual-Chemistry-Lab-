import { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { APPARATUS_DISPLAY_NAMES } from '../../data/storageConfig';

const BELT_SLOTS = 12;
const SLOT_WIDTH = 0.35;
const BELT_LENGTH = BELT_SLOTS * SLOT_WIDTH;
const BELT_HEIGHT = 0.05;
const BELT_DEPTH = 0.4;

export default function InventoryBelt({
  collectedItems = [],
  chemicals = {},
  onItemSelect,
  onItemDrop,
  onItemUse,
  selectedItemId = null,
  isActive = true,
  position = [0, -2.8, 4],
  rotation = [0, 0, 0],
}) {
  const { camera, scene } = useThree();
  const beltRef = useRef();
  const slotRefs = useRef({});
  const itemRefs = useRef({});
  const [hoveredSlot, setHoveredSlot] = useState(null);
  const [draggedItem, setDraggedItem] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, z: 0 });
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

  // Raycast for slot hover
  useFrame(() => {
    if (!camera || !isActive) return;
    raycastRef.current.setFromCamera(mouseRef.current, camera);
    const slotMeshes = Object.values(slotRefs.current).flat();
    const intersects = raycastRef.current.intersectObjects(slotMeshes, true);

    if (intersects.length > 0) {
      const slotIndex = intersects[0].object.userData.slotIndex;
      if (slotIndex !== hoveredSlot) setHoveredSlot(slotIndex);
    } else if (hoveredSlot !== null) {
      setHoveredSlot(null);
    }
  });

  // Dragged item follows mouse in 3D space
  useFrame(({ clock }) => {
    if (draggedItem && camera) {
      raycastRef.current.setFromCamera(mouseRef.current, camera);
      const planeY = position[1] + 0.5;
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -planeY);
      const intersectPoint = new THREE.Vector3();
      raycastRef.current.ray.intersectPlane(plane, intersectPoint);

      if (intersectPoint) {
        const itemMesh = itemRefs.current[draggedItem.id];
        if (itemMesh) {
          itemMesh.position.lerp(
            new THREE.Vector3(intersectPoint.x + dragOffset.x, planeY + 0.3, intersectPoint.z + dragOffset.z),
            0.15
          );
        }
      }
    }
  });

  const handleMouseDown = (item, index) => {
    if (!isActive) return;
    setDraggedItem({ ...item, beltIndex: index });
    setDragOffset({ x: 0, z: 0 });
    if (onItemSelect) onItemSelect(item);
  };

  const handleMouseUp = () => {
    if (draggedItem) {
      // Check if dropped on workstation (z < 0 area)
      const itemMesh = itemRefs.current[draggedItem.id];
      if (itemMesh && itemMesh.position.z < 1) {
        if (onItemUse) onItemUse(draggedItem);
      } else if (onItemDrop) {
        onItemDrop(draggedItem);
      }
      setDraggedItem(null);
    }
  };

  useEffect(() => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.addEventListener('mousedown', handleMouseDown);
      canvas.addEventListener('mouseup', handleMouseUp);
      return () => {
        canvas.removeEventListener('mousedown', handleMouseDown);
        canvas.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggedItem, collectedItems]);

  // Organize items into belt slots
  const slottedItems = useMemo(() => {
    const slots = new Array(BELT_SLOTS).fill(null);
    collectedItems.forEach((item, index) => {
      if (index < BELT_SLOTS) slots[index] = { ...item, beltIndex: index };
    });
    return slots;
  }, [collectedItems]);

  if (!isActive) return null;

  return (
    <group ref={beltRef} position={position} rotation={rotation} name="inventory-belt">
      {/* Belt base - conveyor style */}
      <mesh name="belt-base" receiveShadow>
        <boxGeometry args={[BELT_LENGTH + 0.2, BELT_HEIGHT, BELT_DEPTH + 0.1]} />
        <meshStandardMaterial
          color="#1a1a2e"
          roughness={0.8}
          metalness={0.2}
        />
      </mesh>

      {/* Belt surface with animated texture */}
      <mesh
        name="belt-surface"
        position={[0, BELT_HEIGHT / 2 + 0.001, 0]}
        receiveShadow
      >
        <boxGeometry args={[BELT_LENGTH, 0.02, BELT_DEPTH]} />
        <meshStandardMaterial
          color="#2d3748"
          roughness={0.6}
          metalness={0.1}
          map={createBeltTexture()}
        />
      </mesh>

      {/* Side rails */}
      <mesh name="rail-left" position={[-BELT_LENGTH / 2 - 0.05, 0.15, 0]} castShadow>
        <boxGeometry args={[0.04, 0.3, BELT_DEPTH + 0.1]} />
        <meshStandardMaterial color="#2d3748" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh name="rail-right" position={[BELT_LENGTH / 2 + 0.05, 0.15, 0]} castShadow>
        <boxGeometry args={[0.04, 0.3, BELT_DEPTH + 0.1]} />
        <meshStandardMaterial color="#2d3748" roughness={0.5} metalness={0.3} />
      </mesh>

      {/* Slot dividers */}
      {Array.from({ length: BELT_SLOTS + 1 }).map((_, i) => (
        <mesh
          key={`divider-${i}`}
          position={[-BELT_LENGTH / 2 + i * SLOT_WIDTH, 0.12, 0]}
          castShadow
        >
          <boxGeometry args={[0.02, 0.2, BELT_DEPTH]} />
          <meshStandardMaterial
            color={i > 0 && i < BELT_SLOTS && slottedItems[i - 1] ? '#48bb78' : '#4a5568'}
            roughness={0.4}
            metalness={0.2}
            emissive={i > 0 && i < BELT_SLOTS && slottedItems[i - 1] ? '#48bb78' : '#000000'}
            emissiveIntensity={i > 0 && i < BELT_SLOTS && slottedItems[i - 1] ? 0.3 : 0}
          />
        </mesh>
      ))}

      {/* Slot zones - interactive areas */}
      {slottedItems.map((item, index) => {
        const x = -BELT_LENGTH / 2 + index * SLOT_WIDTH + SLOT_WIDTH / 2;
        const isHovered = hoveredSlot === index;
        const isSelected = selectedItemId === (item?.id || `slot-${index}`);
        const isDragging = draggedItem?.beltIndex === index;

        return (
          <group key={`slot-${index}`}>
            {/* Slot hit area */}
            <mesh
              ref={(el) => { slotRefs.current[index] = el; }}
              name={`slot-${index}`}
              position={[x, 0.25, 0]}
              userData={{ slotIndex: index }}
              onPointerOver={() => setHoveredSlot(index)}
              onPointerOut={() => setHoveredSlot(null)}
              onClick={() => item && handleMouseDown(item, index)}
            >
              <boxGeometry args={[SLOT_WIDTH - 0.02, 0.5, BELT_DEPTH - 0.02]} />
              <meshBasicMaterial
                transparent
                opacity={isHovered || isSelected ? 0.15 : 0}
                color={isSelected ? '#67e5db' : (isHovered ? '#48bb78' : '#4a90d9')}
                side={THREE.DoubleSide}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>

            {/* Item 3D representation */}
            {item && !isDragging && (
              <ItemModel
                ref={(el) => { itemRefs.current[item.id] = el; }}
                item={item}
                chemicals={chemicals}
                position={[x, 0.45, 0]}
                isSelected={isSelected}
                isHovered={isHovered}
              />
            )}
          </group>
        );
      })}

      {/* Empty slot indicators */}
      {slottedItems.map((item, index) => {
        if (item) return null;
        const x = -BELT_LENGTH / 2 + index * SLOT_WIDTH + SLOT_WIDTH / 2;
        const isHovered = hoveredSlot === index;

        return (
          <mesh
            key={`empty-${index}`}
            position={[x, 0.3, 0]}
            onPointerOver={() => setHoveredSlot(index)}
            onPointerOut={() => setHoveredSlot(null)}
          >
            <ringGeometry args={[0.12, 0.15, 16]} />
            <meshBasicMaterial
              color={isHovered ? '#67e5db' : '#4a5568'}
              transparent
              opacity={isHovered ? 0.4 : 0.15}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      {/* Belt label */}
      <mesh name="belt-label" position={[0, 0.6, -BELT_DEPTH / 2 - 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2, 0.4]} />
        <meshBasicMaterial
          color="#67e5db"
          transparent
          opacity={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Dragged item follows cursor (rendered separately at world position) */}
      {draggedItem && (
        <ItemModel
          ref={(el) => { itemRefs.current[draggedItem.id] = el; }}
          item={draggedItem}
          chemicals={chemicals}
          position={[0, 0, 0]} // Position updated in useFrame
          isSelected={true}
          isDragging={true}
        />
      )}

      {/* Drop zone hint */}
      <mesh
        name="drop-zone-hint"
        position={[0, 0.02, -2]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={draggedItem !== null}
      >
        <ringGeometry args={[0.8, 1.2, 32]} />
        <meshBasicMaterial
          color="#48bb78"
          transparent
          opacity={0.3 + Math.sin(performance.now() / 300) * 0.2}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

function ItemModel({ item, chemicals, position, isSelected, isHovered, isDragging }) {
  const modelRef = useRef();
  const [bobPhase, setBobPhase] = useState(Math.random() * Math.PI * 2);

  useFrame(({ clock }) => {
    if (!isDragging && modelRef.current) {
      const bob = Math.sin(clock.getElapsedTime() * 2 + bobPhase) * 0.02;
      modelRef.current.position.y = position[1] + bob;
      modelRef.current.rotation.y += 0.005;
    }
  });

  const isChemical = item.type === 'chemical';
  const chemData = isChemical ? chemicals[item.id] : null;
  const color = isChemical ? (chemData?.color || '#4a90d9') : '#4a90d9';
  const name = isChemical ? (chemData?.name || item.id) : (APPARATUS_DISPLAY_NAMES[item.id] || item.id);

  if (isChemical) {
    return (
      <group ref={modelRef} position={position} name={`item-${item.id}`}>
        {/* Chemical bottle */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.07, 0.05, 0.5, 12]} />
          <meshStandardMaterial
            color={color}
            transparent
            opacity={0.7}
            roughness={0.1}
            metalness={0.1}
            transmission={0.9}
            thickness={0.1}
            emissive={isSelected ? '#ffff00' : '#000000'}
            emissiveIntensity={isSelected ? 0.4 : 0}
          />
        </mesh>
        <mesh position={[0, -0.25 + 0.15, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.045, 0.035, 0.3, 12]} />
          <meshStandardMaterial
            color={color}
            transparent
            opacity={0.8}
            roughness={0.2}
            metalness={0}
            transmission={0.5}
            thickness={0.05}
          />
        </mesh>
        <mesh position={[0, 0.27, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.035, 0.03, 0.08, 8]} />
          <meshStandardMaterial color="#8b4513" roughness={0.8} metalness={0} />
        </mesh>

        {isSelected && (
          <mesh scale={1.3}>
            <cylinderGeometry args={[0.08, 0.06, 0.55, 12]} />
            <meshBasicMaterial
              color="#67e5db"
              transparent
              opacity={0.2}
              side={THREE.BackSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}

        {/* Label billboard */}
        <BillboardText text={name} position={[0, 0.6, 0]} size={0.8} color={isSelected ? '#67e5db' : '#eaf7f8'} />
      </group>
    );
  } else {
    // Apparatus models
    return (
      <group ref={modelRef} position={position} name={`item-${item.id}`}>
        {renderApparatusModel(item.id, color, isSelected)}
        {isSelected && (
          <mesh scale={1.3}>
            <boxGeometry args={[0.6, 0.6, 0.6]} />
            <meshBasicMaterial
              color="#67e5db"
              transparent
              opacity={0.15}
              side={THREE.BackSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}
        <BillboardText text={name} position={[0, 0.8, 0]} size={0.7} color={isSelected ? '#67e5db' : '#eaf7f8'} />
      </group>
    );
  }
}

function renderApparatusModel(id, color, isSelected) {
  const emissive = isSelected ? '#ffff00' : '#000000';
  const emissiveIntensity = isSelected ? 0.3 : 0;

  const glassMaterial = (color) => ({
    color,
    transparent: true,
    opacity: 0.7,
    roughness: 0.1,
    metalness: 0.1,
    transmission: 0.9,
    thickness: 0.1,
    emissive,
    emissiveIntensity,
  });

  const metalMaterial = (color) => ({
    color,
    roughness: 0.4,
    metalness: 0.8,
    emissive,
    emissiveIntensity,
  });

  // Beakers
  if (id.includes('beaker')) {
    return (
      <>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.12, 0.1, 0.35, 16]} />
          <meshStandardMaterial {...glassMaterial(color)} />
        </mesh>
        <mesh position={[0.1, 0, 0]} castShadow receiveShadow>
          <torusGeometry args={[0.02, 0.008, 8, 16, Math.PI]} />
          <meshStandardMaterial {...glassMaterial(color)} />
        </mesh>
      </>
    );
  }

  // Test tubes
  if (id.includes('test-tube') && !id.includes('rack') && !id.includes('holder')) {
    return (
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.05, 0.045, 0.4, 12, 1, true]} />
        <meshStandardMaterial {...glassMaterial(color)} />
      </mesh>
    );
  }

  // Conical flasks
  if (id.includes('conical-flask')) {
    return (
      <mesh castShadow receiveShadow>
        <coneGeometry args={[0.1, 0.3, 16]} />
        <meshStandardMaterial {...glassMaterial(color)} />
      </mesh>
    );
  }

  // Volumetric flasks
  if (id.includes('volumetric-flask')) {
    return (
      <group>
        <mesh position={[0, -0.1, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial {...glassMaterial(color)} />
        </mesh>
        <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.03, 0.025, 0.3, 12]} />
          <meshStandardMaterial {...glassMaterial(color)} />
        </mesh>
      </group>
    );
  }

  // Measuring cylinders
  if (id.includes('measuring-cylinder')) {
    return (
      <group>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.08, 0.07, 0.4, 16]} />
          <meshStandardMaterial {...glassMaterial(color)} />
        </mesh>
        <mesh position={[0.08, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.02, 0.35, 0.02]} />
          <meshStandardMaterial {...metalMaterial('#718096')} />
        </mesh>
      </group>
    );
  }

  // Burettes
  if (id.includes('burette')) {
    return (
      <group>
        <mesh position={[0, -0.05, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.025, 0.02, 0.5, 12]} />
          <meshStandardMaterial {...glassMaterial(color)} />
        </mesh>
        <mesh position={[0, -0.3, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.03, 0.025, 0.05, 8]} />
          <meshStandardMaterial {...metalMaterial('#718096')} />
        </mesh>
      </group>
    );
  }

  // Pipettes
  if (id.includes('pipette')) {
    return (
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.02, 0.015, 0.45, 12]} />
        <meshStandardMaterial {...glassMaterial(color)} />
      </mesh>
    );
  }

  // Bunsen burner
  if (id === 'bunsen-burner') {
    return (
      <group>
        <mesh position={[0, -0.05, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.1, 16]} />
          <meshStandardMaterial {...metalMaterial('#4a5568')} />
        </mesh>
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.03, 0.02, 0.2, 12]} />
          <meshStandardMaterial {...metalMaterial('#2d3748')} />
        </mesh>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.05, 16]} />
          <meshStandardMaterial {...metalMaterial('#1a202c')} />
        </mesh>
      </group>
    );
  }

  // Tripod stand
  if (id === 'tripod-stand') {
    return (
      <group>
        <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.15, 0.15, 0.05, 16]} />
          <meshStandardMaterial {...metalMaterial('#4a5568')} />
        </mesh>
        <mesh position={[0, -0.05, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.12, 0.02, 0.4, 16]} />
          <meshStandardMaterial {...metalMaterial('#4a5568')} />
        </mesh>
      </group>
    );
  }

  // Wire gauze
  if (id === 'wire-gauze') {
    return (
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.02, 0.25]} />
        <meshStandardMaterial {...metalMaterial('#718096')} />
      </mesh>
    );
  }

  // Retort stand
  if (id === 'retort-stand') {
    return (
      <group>
        <mesh position={[0, -0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.05, 0.15]} />
          <meshStandardMaterial {...metalMaterial('#4a5568')} />
        </mesh>
        <mesh position={[0.1, 0.25, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.7, 12]} />
          <meshStandardMaterial {...metalMaterial('#4a5568')} />
        </mesh>
      </group>
    );
  }

  // Clamps
  if (id.includes('clamp')) {
    return (
      <group>
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.3, 8]} />
          <meshStandardMaterial {...metalMaterial('#4a5568')} />
        </mesh>
        <mesh position={[0, 0.15, 0]} rotation={[0, 0, Math.PI / 4]} castShadow receiveShadow>
          <boxGeometry args={[0.15, 0.03, 0.03]} />
          <meshStandardMaterial {...metalMaterial('#4a5568')} />
        </mesh>
      </group>
    );
  }

  // Thermometers
  if (id.includes('thermometer')) {
    return (
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.015, 0.01, 0.4, 8]} />
        <meshStandardMaterial {...glassMaterial(color)} />
      </mesh>
    );
  }

  // Digital balance
  if (id.includes('balance')) {
    return (
      <group>
        <mesh position={[0, -0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 0.08, 0.18]} />
          <meshStandardMaterial {...metalMaterial('#2d3748')} />
        </mesh>
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.15, 0.03, 0.12]} />
          <meshStandardMaterial color="#1a1a2e" roughness={0.3} metalness={0.2} />
        </mesh>
      </group>
    );
  }

  // Safety goggles
  if (id === 'safety-goggles') {
    return (
      <group>
        <mesh position={[-0.06, 0, 0]} castShadow receiveShadow>
          <torusGeometry args={[0.05, 0.01, 8, 16]} />
          <meshStandardMaterial {...metalMaterial('#2d3748')} />
        </mesh>
        <mesh position={[0.06, 0, 0]} castShadow receiveShadow>
          <torusGeometry args={[0.05, 0.01, 8, 16]} />
          <meshStandardMaterial {...metalMaterial('#2d3748')} />
        </mesh>
        <mesh position={[0, 0, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.03, 0.01, 0.01]} />
          <meshStandardMaterial {...metalMaterial('#2d3748')} />
        </mesh>
      </group>
    );
  }

  // Default generic apparatus
  return (
    <mesh castShadow receiveShadow>
      <boxGeometry args={[0.2, 0.2, 0.2]} />
      <meshStandardMaterial {...metalMaterial(color)} />
    </mesh>
  );
}

function BillboardText({ text, position, size, color }) {
  const textRef = useRef();

  useFrame(({ camera }) => {
    if (textRef.current && camera) {
      textRef.current.quaternion.copy(camera.quaternion);
    }
  });

  return (
    <mesh ref={textRef} position={position} scale={size}>
      <planeGeometry args={[1, 0.2]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.9}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

// Create animated belt texture
function createBeltTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  // Base
  ctx.fillStyle = '#2d3748';
  ctx.fillRect(0, 0, 512, 64);

  // Grooves
  ctx.strokeStyle = '#1a202c';
  ctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 64);
    ctx.stroke();
  }

  // Highlights
  ctx.strokeStyle = '#4a5568';
  ctx.lineWidth = 0.5;
  for (let i = 8; i < 512; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 64);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.set(BELT_LENGTH, 1);
  return texture;
}