
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { Photo } from '../types';

interface PhotoSphereProps {
  photos: Photo[];
  onSelectPhoto: (photo: Photo) => void;
  handCursor: { x: number; y: number } | null;
  isPointing: boolean;
}

const Mesh = 'mesh' as any;
const PlaneGeometry = 'planeGeometry' as any;
const MeshBasicMaterial = 'meshBasicMaterial' as any;
const Group = 'group' as any;
const SphereGeometry = 'sphereGeometry' as any;

const PhotoItem: React.FC<{ 
  photo: Photo; 
  position: THREE.Vector3; 
  onSelect: (p: Photo) => void;
  isHovered: boolean;
}> = ({ photo, position, onSelect, isHovered }) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const texture = useTexture(photo.url);
  const lookAt = new THREE.Vector3(0, 0, 0);

  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.getElapsedTime();
      meshRef.current.position.y = position.y + Math.sin(time + position.x) * 0.1;
      meshRef.current.lookAt(lookAt);
      
      // Scaling effect on hover
      const targetScale = isHovered ? 1.2 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, 1), 0.1);
    }
  });

  return (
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
        opacity={isHovered ? 1 : 0.85} 
        color={isHovered ? '#ffffff' : '#cccccc'}
      />
    </Mesh>
  );
};

const PhotoSphere: React.FC<PhotoSphereProps> = ({ photos, onSelectPhoto, handCursor, isPointing }) => {
  const groupRef = useRef<THREE.Group>(null!);
  const { raycaster, camera, scene } = useThree();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const dwellTimer = useRef<number | null>(null);

  const sphereItems = useMemo(() => {
    const radius = 8;
    return photos.map((photo, i) => {
      const phi = Math.acos(-1 + (2 * i) / (photos.length - 1 || 1));
      const theta = Math.sqrt(photos.length * Math.PI) * phi;
      const x = radius * Math.cos(theta) * Math.sin(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(phi);
      return { photo, position: new THREE.Vector3(x, y, z) };
    });
  }, [photos]);

  useFrame(() => {
    if (handCursor) {
      // Raycasting from hand position
      const mouse = new THREE.Vector2(handCursor.x, handCursor.y);
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(groupRef.current.children, true);

      if (intersects.length > 0) {
        const firstIntersect = intersects[0].object as any;
        // In this setup, we identify the photo by its position in the array or by adding metadata to the mesh
        // For simplicity, let's find the item closest to the intersection point
        const hoveredItem = sphereItems.find(item => item.position.distanceTo(firstIntersect.position) < 0.1);
        
        if (hoveredItem) {
          if (hoveredId !== hoveredItem.photo.id) {
            setHoveredId(hoveredItem.photo.id);
            // Reset dwell timer
            if (dwellTimer.current) window.clearTimeout(dwellTimer.current);
            
            // "Chỉ tay để nhấn" - Selection Logic
            if (isPointing) {
              dwellTimer.current = window.setTimeout(() => {
                onSelectPhoto(hoveredItem.photo);
              }, 1200); // 1.2s dwell to select
            }
          }
        }
      } else {
        setHoveredId(null);
        if (dwellTimer.current) {
          window.clearTimeout(dwellTimer.current);
          dwellTimer.current = null;
        }
      }
    }
  });

  return (
    <Group ref={groupRef}>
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
          isHovered={hoveredId === item.photo.id}
        />
      ))}
    </Group>
  );
};

export default PhotoSphere;
