import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, Sparkles, Float, Environment } from '@react-three/drei';
import * as THREE from 'three';

export function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function BackgroundVideoLayer({ src }) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 25%, rgba(22, 38, 84, 0.55) 0%, rgba(4, 8, 20, 0.96) 75%)',
        }}
      />
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <video
        key={src}
        src={src}
        autoPlay
        loop
        muted
        playsInline
        onError={() => setHasError(true)}
        className="h-full w-full object-cover opacity-35 transition-opacity duration-1000"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#040814]/80 via-[#040814]/55 to-[#040814]/90" />
    </div>
  );
}

function CameraRig({ currentPage }) {
  useFrame((state, delta) => {
    const targetZ = currentPage === 1 ? 8 : currentPage === 2 ? 6.5 : currentPage === 3 ? 7.2 : currentPage === 4 ? 9 : 6.8;
    const targetY = currentPage === 2 ? 0.6 : currentPage === 5 ? 0.4 : 0.2;
    const px = state.pointer.x * 0.45;
    const py = state.pointer.y * 0.25;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, px, delta * 1.8);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY + py, delta * 1.8);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, delta * 1.5);
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

function GlowingPortal() {
  const ringRef = useRef();
  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.18;
    }
  });

  return (
    <Float speed={1.6} rotationIntensity={0.2} floatIntensity={0.5}>
      <group position={[0, 0.2, -1.5]}>
        <mesh ref={ringRef}>
          <torusGeometry args={[2.1, 0.045, 24, 96]} />
          <meshStandardMaterial
            color="#D4AF37"
            emissive="#D4AF37"
            emissiveIntensity={1.6}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[1.85, 0.018, 16, 80]} />
          <meshStandardMaterial
            color="#F7E7CE"
            emissive="#F7E7CE"
            emissiveIntensity={0.9}
          />
        </mesh>
        <pointLight color="#D4AF37" intensity={3.5} distance={10} />
      </group>
    </Float>
  );
}

export function BirthdayCake3D({ candlesLit = true, position = [0, -0.9, 0], scale = 1 }) {
  const cakeGroup = useRef();
  const flameRefs = useRef([]);

  const candlePositions = useMemo(
    () => [
      [0, 1.38, 0],
      [-0.36, 1.38, 0.22],
      [0.36, 1.38, 0.22],
      [-0.24, 1.38, -0.32],
      [0.24, 1.38, -0.32],
    ],
    []
  );

  useFrame((state, delta) => {
    if (cakeGroup.current) {
      cakeGroup.current.rotation.y += delta * 0.22;
    }
    const t = state.clock.elapsedTime;
    flameRefs.current.forEach((flame, idx) => {
      if (!flame) return;
      if (candlesLit) {
        const flicker = 1 + Math.sin(t * 10 + idx * 1.7) * 0.14;
        flame.scale.set(1, flicker, 1);
      }
    });
  });

  return (
    <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.25}>
      <group ref={cakeGroup} position={position} scale={scale}>
        {/* Golden Cake Stand */}
        <mesh position={[0, -0.22, 0]} receiveShadow>
          <cylinderGeometry args={[1.45, 1.55, 0.12, 48]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.32, 0.65, 0.4, 32]} />
          <meshStandardMaterial color="#B8860B" metalness={0.85} roughness={0.25} />
        </mesh>

        {/* Bottom Tier */}
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.18, 1.22, 0.68, 48]} />
          <meshStandardMaterial color="#0F1B3D" roughness={0.45} metalness={0.15} />
        </mesh>
        {/* Bottom Gold Ribbon */}
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[1.23, 1.23, 0.08, 48]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Middle Tier */}
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.88, 0.92, 0.52, 48]} />
          <meshStandardMaterial color="#F7E7CE" roughness={0.35} metalness={0.1} />
        </mesh>
        {/* Middle Gold Ribbon */}
        <mesh position={[0, 0.52, 0]}>
          <cylinderGeometry args={[0.93, 0.93, 0.07, 48]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Top Tier */}
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.6, 0.64, 0.36, 48]} />
          <meshStandardMaterial color="#162654" roughness={0.4} metalness={0.2} />
        </mesh>

        {/* Candles */}
        {candlePositions.map((pos, idx) => (
          <group key={idx} position={pos}>
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.032, 0.032, 0.28, 16]} />
              <meshStandardMaterial color="#FFF8E7" roughness={0.3} />
            </mesh>
            {candlesLit ? (
              <group position={[0, 0.33, 0]}>
                <mesh
                  ref={(el) => {
                    flameRefs.current[idx] = el;
                  }}
                >
                  <coneGeometry args={[0.045, 0.13, 16]} />
                  <meshStandardMaterial
                    color="#FFD166"
                    emissive="#FF9F1C"
                    emissiveIntensity={2.8}
                    transparent
                    opacity={0.95}
                  />
                </mesh>
                <pointLight color="#FFB703" intensity={0.9} distance={2.5} />
              </group>
            ) : (
              <Sparkles
                position={[0, 0.36, 0]}
                count={6}
                scale={0.3}
                size={1.8}
                speed={0.8}
                color="#CBD5E1"
                opacity={0.45}
              />
            )}
          </group>
        ))}
      </group>
    </Float>
  );
}

export default function ThreeDScene({ currentPage, candlesLit = true }) {
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
  }, []);

  if (!webglOk) {
    return (
      <div className="pointer-events-none fixed inset-0 z-1 bg-gradient-to-b from-[#040814] via-[#0a122a] to-[#040814] opacity-80" />
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-10">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.2, 8], fov: 48 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <fog attach="fog" args={['#040814', 7, 24]} />
        <ambientLight intensity={0.45} color="#9BB1FF" />
        <directionalLight position={[5, 8, 5]} intensity={1.2} color="#F7E7CE" castShadow />
        <pointLight position={[-5, 3, -3]} intensity={0.8} color="#D4AF37" />

        <Stars radius={45} depth={30} count={1800} factor={3.5} saturation={0.2} fade speed={0.6} />
        <Sparkles
          count={currentPage === 5 ? 110 : 65}
          scale={[14, 8, 8]}
          size={2.2}
          speed={0.35}
          color="#D4AF37"
          opacity={0.65}
        />

        <CameraRig currentPage={currentPage} />

        {currentPage === 1 && <GlowingPortal />}
        {(currentPage === 2 || currentPage === 5) && (
          <BirthdayCake3D
            candlesLit={currentPage === 2 ? true : candlesLit}
            position={currentPage === 2 ? [0, -0.85, 0] : [0, -0.95, 0.2]}
            scale={currentPage === 2 ? 1.05 : 0.95}
          />
        )}

        <Environment preset="night" />
      </Canvas>
    </div>
  );
}
