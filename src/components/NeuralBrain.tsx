'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { EffectComposer, Bloom } from '@react-three/postprocessing';

// Neural Particle System - creates the knowledge graph nodes
function NeuralParticles({ count = 500 }: { count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Generate particle positions in a brain-like shape
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      const radiusBase = 8 + Math.random() * 4;
      const radiusVariation = Math.sin(phi * 3) * Math.cos(theta * 2) * 2;
      const radius = radiusBase + radiusVariation;

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta) * 0.8;
      const z = radius * Math.cos(phi) * 0.7;

      temp.push({
        position: new THREE.Vector3(x, y, z),
        scale: 0.02 + Math.random() * 0.04,
        speed: 0.1 + Math.random() * 0.3,
        offset: Math.random() * Math.PI * 2,
        color: new THREE.Color().setHSL(0.5 + Math.random() * 0.2, 1, 0.5 + Math.random() * 0.3),
      });
    }
    return temp;
  }, [count]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;

    particles.forEach((particle, i) => {
      const { position, scale, speed, offset } = particle;

      dummy.position.set(
        position.x + Math.sin(time * speed + offset) * 0.5,
        position.y + Math.cos(time * speed * 0.5 + offset) * 0.3,
        position.z + Math.sin(time * speed * 0.7 + offset) * 0.4
      );

      const pulseScale = scale * (1 + Math.sin(time * 2 + offset) * 0.3);
      dummy.scale.setScalar(pulseScale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#00FFD1" transparent opacity={0.8} />
    </instancedMesh>
  );
}

// Neural Connections - lines between nearby particles
function NeuralConnections({ particleCount = 200 }: { particleCount?: number }) {
  const linesRef = useRef<THREE.LineSegments>(null);

  const { positions, colors } = useMemo(() => {
    const posArray: number[] = [];
    const colArray: number[] = [];
    const nodePositions: THREE.Vector3[] = [];

    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = 8 + Math.random() * 3;

      nodePositions.push(new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta) * 0.8,
        radius * Math.cos(phi) * 0.7
      ));
    }

    const maxDistance = 4;
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        const dist = nodePositions[i].distanceTo(nodePositions[j]);
        if (dist < maxDistance && Math.random() > 0.7) {
          posArray.push(
            nodePositions[i].x, nodePositions[i].y, nodePositions[i].z,
            nodePositions[j].x, nodePositions[j].y, nodePositions[j].z
          );

          const intensity = 1 - dist / maxDistance;
          colArray.push(
            0, 1 * intensity, 0.82 * intensity, 0.4,
            0.61 * intensity, 0.31 * intensity, 0.87 * intensity, 0.4
          );
        }
      }
    }

    return {
      positions: new Float32Array(posArray),
      colors: new Float32Array(colArray),
    };
  }, [particleCount]);

  useFrame((state) => {
    if (linesRef.current) {
      linesRef.current.rotation.y = state.clock.elapsedTime * 0.02;
      linesRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.01) * 0.1;
    }
  });

  return (
    <lineSegments ref={linesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 4}
          array={colors}
          itemSize={4}
        />
      </bufferGeometry>
      <lineBasicMaterial vertexColors transparent opacity={0.3} />
    </lineSegments>
  );
}

// FedLoRA Core - Central glowing icosahedron
function FedLoraCore() {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.2;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3;

      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      meshRef.current.scale.setScalar(pulse);
    }
    if (glowRef.current) {
      glowRef.current.rotation.x = -state.clock.elapsedTime * 0.1;
      glowRef.current.rotation.y = -state.clock.elapsedTime * 0.15;

      const pulse = 1.5 + Math.sin(state.clock.elapsedTime * 1.5) * 0.2;
      glowRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshBasicMaterial color="#00FFD1" wireframe transparent opacity={0.8} />
      </mesh>

      <mesh ref={glowRef}>
        <icosahedronGeometry args={[1.2, 0]} />
        <meshBasicMaterial color="#9D4EDD" transparent opacity={0.3} />
      </mesh>

      <mesh>
        <sphereGeometry args={[2, 32, 32]} />
        <meshBasicMaterial color="#00FFD1" transparent opacity={0.1} />
      </mesh>

      <OrbitingParticles />
    </group>
  );
}

// Orbiting particles around the core
function OrbitingParticles({ count = 20 }: { count?: number }) {
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const orbits = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      radius: 2.5 + Math.random() * 1.5,
      speed: 0.5 + Math.random() * 1,
      offset: (i / count) * Math.PI * 2,
      tilt: Math.random() * Math.PI * 0.5,
      size: 0.05 + Math.random() * 0.05,
    }));
  }, [count]);

  useFrame((state) => {
    if (!particlesRef.current) return;
    const time = state.clock.elapsedTime;

    orbits.forEach((orbit, i) => {
      const angle = time * orbit.speed + orbit.offset;
      dummy.position.set(
        Math.cos(angle) * orbit.radius,
        Math.sin(angle) * Math.sin(orbit.tilt) * orbit.radius * 0.5,
        Math.sin(angle) * orbit.radius
      );
      dummy.scale.setScalar(orbit.size * (1 + Math.sin(time * 3 + i) * 0.3));
      dummy.updateMatrix();
      particlesRef.current!.setMatrixAt(i, dummy.matrix);
    });

    particlesRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={particlesRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#9D4EDD" transparent opacity={0.9} />
    </instancedMesh>
  );
}

// Synaptic Pulses
function SynapticPulses({ count = 50 }: { count?: number }) {
  const pulsesRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const pulses = useMemo(() => {
    return Array.from({ length: count }, () => {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = 8 + Math.random() * 3;

      return {
        start: new THREE.Vector3(
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.sin(phi) * Math.sin(theta) * 0.8,
          radius * Math.cos(phi) * 0.7
        ),
        end: new THREE.Vector3(
          (radius - 4) * Math.sin(phi + 0.5) * Math.cos(theta + 0.5),
          (radius - 4) * Math.sin(phi + 0.5) * Math.sin(theta + 0.5) * 0.8,
          (radius - 4) * Math.cos(phi + 0.5) * 0.7
        ),
        speed: 0.5 + Math.random() * 1,
        offset: Math.random(),
      };
    });
  }, [count]);

  useFrame((state) => {
    if (!pulsesRef.current) return;
    const time = state.clock.elapsedTime;

    pulses.forEach((pulse, i) => {
      const t = ((time * pulse.speed + pulse.offset) % 1);
      dummy.position.lerpVectors(pulse.start, pulse.end, t);
      dummy.scale.setScalar(0.08 * (1 - Math.abs(t - 0.5) * 2));
      dummy.updateMatrix();
      pulsesRef.current!.setMatrixAt(i, dummy.matrix);
    });

    pulsesRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={pulsesRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#00FFD1" transparent opacity={0.9} />
    </instancedMesh>
  );
}

// Background stars
function Stars({ count = 1000 }: { count?: number }) {
  const starsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 100;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 100;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 100;
    }
    return pos;
  }, [count]);

  useFrame((state) => {
    if (starsRef.current) {
      starsRef.current.rotation.y = state.clock.elapsedTime * 0.01;
    }
  });

  return (
    <points ref={starsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.1} color="#ffffff" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

// Scroll-controlled camera using a ref that gets updated
function ScrollCamera({ scrollProgressRef }: { scrollProgressRef: React.MutableRefObject<number> }) {
  const { camera } = useThree();

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const scrollProgress = scrollProgressRef.current;

    const startZ = 20;
    const endZ = -30;
    const startY = 0;
    const endY = -15;

    const targetZ = THREE.MathUtils.lerp(startZ, endZ, scrollProgress);
    const targetY = THREE.MathUtils.lerp(startY, endY, scrollProgress);

    const idleInfluence = 1 - scrollProgress;
    const idleX = Math.sin(time * 0.1) * 2 * idleInfluence;
    const idleY = Math.cos(time * 0.1) * 1 * idleInfluence;

    // Smooth interpolation
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, idleX, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY + idleY, 0.05);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.05);

    const lookAtY = THREE.MathUtils.lerp(0, -10, scrollProgress);
    camera.lookAt(0, lookAtY, 0);
  });

  return null;
}

interface NeuralBrainProps {
  scrollProgress?: number;
}

export default function NeuralBrain({ scrollProgress = 0 }: NeuralBrainProps) {
  // Use a ref to store scroll progress so it can be accessed in useFrame
  const scrollProgressRef = useRef(scrollProgress);
  scrollProgressRef.current = scrollProgress;

  return (
    <Canvas
      camera={{ position: [0, 0, 20], fov: 60 }}
      gl={{ antialias: true, alpha: true }}
      style={{
        background: 'linear-gradient(180deg, #050508 0%, #0a0a0f 50%, #050508 100%)',
        pointerEvents: 'none'
      }}
    >
      <ScrollCamera scrollProgressRef={scrollProgressRef} />

      {/* Ambient lighting */}
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 0, 0]} intensity={2} color="#00FFD1" />

      {/* Background stars */}
      <Stars count={800} />

      {/* Main neural structure */}
      <group>
        <NeuralParticles count={400} />
        <NeuralConnections particleCount={150} />
        <SynapticPulses count={40} />
      </group>

      {/* Central FedLoRA Core */}
      <FedLoraCore />

      {/* Post-processing effects */}
      <EffectComposer>
        <Bloom
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
          intensity={1.5}
        />
      </EffectComposer>
    </Canvas>
  );
}
