import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

interface ModelProps {
  color: string;
  onClick?: (event: THREE.Intersection) => void;
}

export function HeartModel({ color, onClick }: ModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const x = 0, y = 0;
    shape.moveTo(x, y + 0.5);
    shape.bezierCurveTo(x, y + 0.5, x - 0.4, y, x - 0.5, y);
    shape.bezierCurveTo(x - 0.8, y, x - 0.8, y + 0.35, x - 0.8, y + 0.35);
    shape.bezierCurveTo(x - 0.8, y + 0.55, x - 0.6, y + 0.77, x, y + 1);
    shape.bezierCurveTo(x + 0.6, y + 0.77, x + 0.8, y + 0.55, x + 0.8, y + 0.35);
    shape.bezierCurveTo(x + 0.8, y + 0.35, x + 0.8, y, x + 0.5, y);
    shape.bezierCurveTo(x + 0.4, y, x, y + 0.5, x, y + 0.5);

    const extrudeSettings = {
      depth: 0.4,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.1,
      bevelSegments: 8,
    };
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.02);
    }
  });

  return (
    <group ref={groupRef} rotation={[Math.PI, 0, 0]} scale={1.5}>
      <mesh geometry={geometry} onClick={(e) => onClick?.(e.intersections[0])}>
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
      </mesh>
    </group>
  );
}

export function BrainModel({ color, onClick }: ModelProps) {
  const groupRef = useRef<THREE.Group>(null);

  return (
    <group ref={groupRef}>
      <mesh onClick={(e) => onClick?.(e.intersections[0])}>
        <sphereGeometry args={[0.8, 32, 32]} />
        <meshStandardMaterial color={color} roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh position={[-0.3, 0.2, 0]}>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color={color} roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh position={[0.3, 0.2, 0]}>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color={color} roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh position={[0, -0.4, -0.2]}>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshStandardMaterial color={color} roughness={0.6} metalness={0.1} />
      </mesh>
    </group>
  );
}

export function DNAModel({ color, onClick }: ModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  const helixPoints = useMemo(() => {
    const points1: THREE.Vector3[] = [];
    const points2: THREE.Vector3[] = [];
    const rungs: { pos1: THREE.Vector3; pos2: THREE.Vector3 }[] = [];
    
    for (let i = 0; i <= 100; i++) {
      const t = (i / 100) * Math.PI * 4;
      const y = (i / 100) * 3 - 1.5;
      points1.push(new THREE.Vector3(Math.cos(t) * 0.5, y, Math.sin(t) * 0.5));
      points2.push(new THREE.Vector3(Math.cos(t + Math.PI) * 0.5, y, Math.sin(t + Math.PI) * 0.5));
      
      if (i % 10 === 0) {
        rungs.push({
          pos1: new THREE.Vector3(Math.cos(t) * 0.5, y, Math.sin(t) * 0.5),
          pos2: new THREE.Vector3(Math.cos(t + Math.PI) * 0.5, y, Math.sin(t + Math.PI) * 0.5),
        });
      }
    }
    return { points1, points2, rungs };
  }, []);

  return (
    <group ref={groupRef} onClick={(e) => onClick?.(e.intersections[0])}>
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={helixPoints.points1.length}
            array={new Float32Array(helixPoints.points1.flatMap(p => [p.x, p.y, p.z]))}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color={color} linewidth={2} />
      </line>
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={helixPoints.points2.length}
            array={new Float32Array(helixPoints.points2.flatMap(p => [p.x, p.y, p.z]))}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#e67e22" linewidth={2} />
      </line>
      {helixPoints.rungs.map((rung, i) => (
        <mesh key={i} position={rung.pos1.clone().lerp(rung.pos2, 0.5).toArray()}>
          <cylinderGeometry args={[0.03, 0.03, rung.pos1.distanceTo(rung.pos2), 8]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#2ecc71" : "#9b59b6"} />
        </mesh>
      ))}
      {helixPoints.points1.filter((_, i) => i % 5 === 0).map((p, i) => (
        <mesh key={`sphere1-${i}`} position={p.toArray()}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
      {helixPoints.points2.filter((_, i) => i % 5 === 0).map((p, i) => (
        <mesh key={`sphere2-${i}`} position={p.toArray()}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#e67e22" />
        </mesh>
      ))}
    </group>
  );
}

export function CellModel({ color, onClick }: ModelProps) {
  const organellePositions = useMemo(() => {
    const positions: [number, number, number][] = [];
    for (let i = 0; i < 8; i++) {
      positions.push([
        Math.cos(i * Math.PI / 4) * 0.6,
        Math.sin(i * Math.PI / 4) * 0.6,
        (i * 0.1 - 0.35)
      ]);
    }
    return positions;
  }, []);

  const erPositions = useMemo(() => {
    const positions: [number, number, number][] = [];
    for (let i = 0; i < 6; i++) {
      positions.push([
        -0.4 + (i % 3) * 0.15,
        -0.3 + Math.floor(i / 3) * 0.15,
        0.3
      ]);
    }
    return positions;
  }, []);

  return (
    <group onClick={(e) => onClick?.(e.intersections[0])}>
      <mesh>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color={color} transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.2, 0.1, 0]}>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshStandardMaterial color="#8e44ad" />
      </mesh>
      <mesh position={[0.25, 0.15, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#e74c3c" />
      </mesh>
      {organellePositions.map((pos, i) => (
        <mesh key={i} position={pos}>
          <capsuleGeometry args={[0.08, 0.15, 8, 8]} />
          <meshStandardMaterial color="#e67e22" />
        </mesh>
      ))}
      {erPositions.map((pos, i) => (
        <mesh key={`er-${i}`} position={pos}>
          <torusGeometry args={[0.08, 0.02, 8, 16]} />
          <meshStandardMaterial color="#3498db" />
        </mesh>
      ))}
    </group>
  );
}

export function AtomModel({ color, onClick }: ModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.children.forEach((child, i) => {
        if (child.name.startsWith('orbit')) {
          child.rotation.z = state.clock.elapsedTime * (i + 1) * 0.5;
        }
      });
    }
  });

  return (
    <group ref={groupRef} onClick={(e) => onClick?.(e.intersections[0])}>
      <mesh>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <group key={i} name={`orbit-${i}`} rotation={[0, 0, (i * Math.PI) / 3]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.8 + i * 0.3, 0.02, 8, 64]} />
            <meshStandardMaterial color="#95a5a6" transparent opacity={0.5} />
          </mesh>
          <mesh position={[0.8 + i * 0.3, 0, 0]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial color="#3498db" emissive="#3498db" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function MoleculeModel({ color, onClick }: ModelProps) {
  return (
    <group onClick={(e) => onClick?.(e.intersections[0])}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.4, 32, 32]} />
        <meshStandardMaterial color="#e74c3c" />
      </mesh>
      <mesh position={[-0.7, -0.5, 0]}>
        <sphereGeometry args={[0.25, 32, 32]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0.7, -0.5, 0]}>
        <sphereGeometry args={[0.25, 32, 32]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[-0.35, -0.25, 0]} rotation={[0, 0, Math.PI / 4]}>
        <cylinderGeometry args={[0.08, 0.08, 0.5, 8]} />
        <meshStandardMaterial color="#95a5a6" />
      </mesh>
      <mesh position={[0.35, -0.25, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <cylinderGeometry args={[0.08, 0.08, 0.5, 8]} />
        <meshStandardMaterial color="#95a5a6" />
      </mesh>
    </group>
  );
}

export function LungModel({ color, onClick }: ModelProps) {
  return (
    <group onClick={(e) => onClick?.(e.intersections[0])}>
      <mesh position={[-0.5, 0, 0]} scale={[0.8, 1.2, 0.5]}>
        <sphereGeometry args={[0.6, 32, 32]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0.5, 0, 0]} scale={[0.8, 1.2, 0.5]}>
        <sphereGeometry args={[0.6, 32, 32]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.6, 16]} />
        <meshStandardMaterial color="#f5f5f5" />
      </mesh>
      <mesh position={[-0.3, 0.5, 0]} rotation={[0, 0, Math.PI / 4]}>
        <cylinderGeometry args={[0.08, 0.08, 0.4, 8]} />
        <meshStandardMaterial color="#f5f5f5" />
      </mesh>
      <mesh position={[0.3, 0.5, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <cylinderGeometry args={[0.08, 0.08, 0.4, 8]} />
        <meshStandardMaterial color="#f5f5f5" />
      </mesh>
    </group>
  );
}

export function EyeModel({ color, onClick }: ModelProps) {
  return (
    <group onClick={(e) => onClick?.(e.intersections[0])}>
      <mesh scale={[1, 0.8, 0.8]}>
        <sphereGeometry args={[0.8, 32, 32]} />
        <meshStandardMaterial color="#f5f5f5" />
      </mesh>
      <mesh position={[0, 0, 0.7]}>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0, 0.85]}>
        <sphereGeometry args={[0.15, 32, 32]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      <mesh position={[0, 0, 0.9]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[-0.5, 0, -0.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.8, 8]} />
        <meshStandardMaterial color="#e74c3c" />
      </mesh>
    </group>
  );
}
