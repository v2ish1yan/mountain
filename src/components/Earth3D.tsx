import { useRef, useMemo, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Html } from '@react-three/drei';
import * as THREE from 'three';
import { useStore, mountains, Mountain } from '../store';

const EARTH_RADIUS = 5;

// Convert lat/lng to 3D Cartesian coordinates
function latLngToVector3(lat: number, lng: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = (radius * Math.sin(phi) * Math.sin(theta));
  const y = (radius * Math.cos(phi));

  return new THREE.Vector3(x, y, z);
}

function Marker({ mountain, onClick }: { mountain: Mountain, onClick: (m: Mountain) => void }) {
  const position = useMemo(() => latLngToVector3(mountain.lat, mountain.lng, EARTH_RADIUS + 0.05), [mountain]);
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (meshRef.current) {
      // Breathing effect
      const scale = 1 + Math.sin(clock.elapsedTime * 3) * 0.2;
      meshRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group position={position}>
      <mesh 
        ref={meshRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          onClick(mountain);
        }}
      >
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color={hovered ? "#F59E0B" : "#10B981"} />
      </mesh>
      
      {/* Glow effect */}
      <mesh>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshBasicMaterial color="#10B981" transparent opacity={0.3} blending={THREE.AdditiveBlending} />
      </mesh>
      
      {hovered && (
        <Html position={[0, 0.2, 0]} center style={{ pointerEvents: 'none' }}>
          <div className="px-2 py-1 bg-black/80 backdrop-blur text-white text-xs rounded border border-emerald-500 whitespace-nowrap shadow-[0_0_10px_rgba(16,185,129,0.5)]">
            {mountain.name}
          </div>
        </Html>
      )}
    </group>
  );
}

export function Earth3D() {
  const { setSelectedMountain, selectedMountain } = useStore();
  const earthGroup = useRef<THREE.Group>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null);
  const { camera } = useThree();

  useFrame(() => {
    if (!selectedMountain && earthGroup.current) {
      // Auto rotate slowly when no mountain is selected
      earthGroup.current.rotation.y += 0.001;
    }
    
    // Smooth camera movement towards selected mountain
    if (selectedMountain && controlsRef.current) {
      const targetPos = latLngToVector3(selectedMountain.lat, selectedMountain.lng, EARTH_RADIUS);
      // Determine camera position a bit further out
      const camPos = targetPos.clone().normalize().multiplyScalar(EARTH_RADIUS * 2);
      
      camera.position.lerp(camPos, 0.05);
      controlsRef.current.target.lerp(targetPos, 0.05);
      controlsRef.current.update();
    }
  });

  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight position={[10, 10, 5]} intensity={2} color="#ffffff" />
      
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      <group ref={earthGroup}>
        {/* Earth Sphere */}
        <mesh>
          <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
          <meshStandardMaterial 
            color="#1D4ED8" 
            roughness={0.8}
            metalness={0.2}
          />
        </mesh>
        
        {/* Atmosphere */}
        <mesh>
          <sphereGeometry args={[EARTH_RADIUS * 1.05, 64, 64]} />
          <meshBasicMaterial 
            color="#3B82F6" 
            transparent 
            opacity={0.15} 
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>

        {mountains.map((mountain) => (
          <Marker key={mountain.id} mountain={mountain} onClick={(m) => setSelectedMountain(m)} />
        ))}
      </group>
      
      <OrbitControls 
        ref={controlsRef}
        enablePan={false}
        enableZoom={true}
        minDistance={EARTH_RADIUS * 1.2}
        maxDistance={EARTH_RADIUS * 5}
        autoRotate={!selectedMountain}
        autoRotateSpeed={0.5}
      />
    </>
  );
}