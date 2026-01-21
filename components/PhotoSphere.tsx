
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture, Float } from '@react-three/drei';
import * as THREE from 'three';
import { Photo } from '../types';

interface PhotoSphereProps {
  photos: Photo[];
  onSelectPhoto: (photo: Photo) => void;
}

// Fix: Define intrinsic elements as components to bypass JSX type checking in problematic environments
const Mesh = 'mesh' as any;
const PlaneGeometry = 'planeGeometry' as any;
const MeshBasicMaterial = 'meshBasicMaterial' as any;
const Group = 'group' as any;
const SphereGeometry = 'sphereGeometry' as any;

const PhotoItem: React.FC<{ photo: Photo; position: THREE.Vector3; onSelect: (p: Photo) => void }> = ({ photo, position, onSelect }) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const texture = useTexture(photo.url);
  
  // Orient plane towards center
  const lookAt = new THREE.Vector3(0, 0, 0);

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle floating animation
      const time = state.clock.getElapsedTime();
      meshRef.current.position.y = position.y + Math.sin(time + position.x) * 0.1;
      meshRef.current.lookAt(lookAt);
    }
  });

  return (
    /* Fix: Using aliased components for Three.js intrinsics to avoid JSX type errors */
    <Mesh 
      ref={meshRef} 
      position={position} 
      onClick={(e: any) => {
        e.stopPropagation();
        onSelect(photo);
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'default')}
    >
      <PlaneGeometry args={[2, 1.5]} />
      <MeshBasicMaterial 
        map={texture} 
        side={THREE.DoubleSide} 
        transparent 
        opacity={0.9} 
      />
    </Mesh>
  );
};

const PhotoSphere: React.FC<PhotoSphereProps> = ({ photos, onSelectPhoto }) => {
  const groupRef = useRef<THREE.Group>(null!);

  const sphereItems = useMemo(() => {
    const radius = 8;
    return photos.map((photo, i) => {
      // Golden spiral distribution for even points on a sphere
      const phi = Math.acos(-1 + (2 * i) / (photos.length - 1 || 1));
      const theta = Math.sqrt(photos.length * Math.PI) * phi;
      
      const x = radius * Math.cos(theta) * Math.sin(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(phi);
      
      return {
        photo,
        position: new THREE.Vector3(x, y, z)
      };
    });
  }, [photos]);

  return (
    /* Fix: Using aliased components for Three.js intrinsics to avoid JSX type errors */
    <Group ref={groupRef}>
      {/* Decorative core glow */}
      <Mesh>
        <SphereGeometry args={[2, 32, 32]} />
        <MeshBasicMaterial color="#13b6ec" transparent opacity={0.05} />
      </Mesh>
      
      {sphereItems.map((item) => (
        <PhotoItem 
          key={item.photo.id} 
          photo={item.photo} 
          position={item.position} 
          onSelect={onSelectPhoto}
        />
      ))}
    </Group>
  );
};

export default PhotoSphere;
