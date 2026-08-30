import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

/* ---- helix curve = the "spring" ---- */
function makeHelixGeometry() {
  const pts: THREE.Vector3[] = [];
  const turns = 6.2, radius = 1.55, height = 5.4, N = 420;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const angle = turns * Math.PI * 2 * t;
    pts.push(new THREE.Vector3(Math.cos(angle) * radius, (t - 0.5) * height, Math.sin(angle) * radius));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, 0.085, 16, false);
}

function SpringCoil() {
  const group = useRef<THREE.Group>(null);
  const geom = useMemo(() => makeHelixGeometry(), []);
  const capA = useMemo(() => new THREE.SphereGeometry(0.16, 16, 16), []);
  const capB = useMemo(() => new THREE.SphereGeometry(0.16, 16, 16), []);

  useFrame((state, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * 0.28;
      group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.35) * 0.06;
    }
  });

  return (
    <group ref={group}>
      <mesh geometry={geom}>
        <meshStandardMaterial color="#6db33f" metalness={0.72} roughness={0.22} emissive="#1d4a10" emissiveIntensity={0.55} />
      </mesh>
      <mesh geometry={capA} position={[1.55, -2.7, 0]}>
        <meshStandardMaterial color="#a5e874" emissive="#3d7026" emissiveIntensity={1.4} />
      </mesh>
      <mesh geometry={capB} position={[-1.55, 2.7, 0]}>
        <meshStandardMaterial color="#a5e874" emissive="#3d7026" emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
}

function Orbiter({ radius, speed, size, color, y = 0, offset }: {
  radius: number; speed: number; size: number; color: string; y?: number; offset: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + offset;
    if (ref.current) {
      ref.current.position.set(Math.cos(t) * radius, y + Math.sin(t * 1.7) * 0.55, Math.sin(t) * radius);
      ref.current.rotation.x += 0.01;
      ref.current.rotation.y += 0.014;
    }
  });
  return (
    <mesh ref={ref}>
      <octahedronGeometry args={[size, 0]} />
      <meshStandardMaterial color={color} metalness={0.5} roughness={0.3} emissive={color} emissiveIntensity={0.35} flatShading />
    </mesh>
  );
}

function Particles({ count = 650 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 7 + Math.random() * 12;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.02;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#a5e874" transparent opacity={0.55} sizeAttenuation depthWrite={false} />
    </points>
  );
}

function WireShell() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.elapsedTime * 0.06;
      ref.current.rotation.x = Math.sin(clock.elapsedTime * 0.2) * 0.15;
    }
  });
  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[4.6, 1]} />
      <meshBasicMaterial color="#2c5a1c" wireframe transparent opacity={0.22} />
    </mesh>
  );
}

function ParallaxRig({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ pointer }) => {
    if (ref.current) {
      ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, pointer.x * 0.22, 0.05);
      ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, pointer.y * 0.16, 0.05);
    }
  });
  return <group ref={ref}>{children}</group>;
}

export default function Scene() {
  return (
    <div className="absolute inset-0 z-0 opacity-90">
      <Canvas camera={{ position: [0, 0.4, 10.5], fov: 42 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.35} />
        <pointLight position={[6, 4, 6]} intensity={90} color="#b6ff7d" />
        <pointLight position={[-6, -3, -4]} intensity={45} color="#3d7026" />
        <spotLight position={[0, 8, 4]} angle={0.5} penumbra={1} intensity={70} color="#e9ffd1" />
        <ParallaxRig>
          <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.9}>
            <group rotation={[0.28, 0, -0.1]}>
              <SpringCoil />
            </group>
          </Float>
          <Orbiter radius={4.4} speed={0.5} size={0.22} color="#8bd450" y={1.2} offset={0} />
          <Orbiter radius={5.2} speed={0.34} size={0.3} color="#3d7026" y={-1.4} offset={2.2} />
          <Orbiter radius={3.7} speed={0.66} size={0.15} color="#d3f9a2" y={0.2} offset={4.1} />
          <WireShell />
          <Particles />
        </ParallaxRig>
      </Canvas>
    </div>
  );
}
