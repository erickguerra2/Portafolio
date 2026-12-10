"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { frameSample } from "@/lib/keyframes";
import { SUN_POSITION } from "../Atmosphere";
import { createCloudMaterial, mulberry32 } from "../shaders/clouds";
import { terrainHeight, VOLCANOES } from "./terrain";

const SIZE = 1000;
const CENTER_Z = -220;

type Props = { segments?: number };

/** Acto 1: valle y volcanes nocturnos con la luz dorada del amanecer en las cimas. */
export default function MountainScene({ segments = 256 }: Props) {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(SIZE, SIZE, segments, segments);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const low = new THREE.Color("#06080d");
    const mid = new THREE.Color("#1a1c24");
    const peak = new THREE.Color("#8a6136");
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) + CENTER_Z;
      const h = terrainHeight(x, z);
      pos.setY(i, h);
      const t = Math.min(1, Math.max(0, h / 70));
      c.copy(low).lerp(mid, t);
      const gold = Math.min(1, Math.max(0, (h - 85) / 60));
      c.lerp(peak, gold * gold);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, [segments]);

  return (
    <group>
      <mesh geometry={geometry} position={[0, 0, CENTER_Z]}>
        <meshStandardMaterial vertexColors roughness={0.92} metalness={0.05} />
      </mesh>
      <SunGlow />
      <Fumarole />
    </group>
  );
}

/** Resplandor dorado del sol bajo el horizonte (billboard aditivo). */
function SunGlow() {
  const mesh = useRef<THREE.Mesh>(null);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uGlow: { value: 1 }, uColor: { value: new THREE.Color("#ffb45c") } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform float uGlow;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            float d = length(vUv - 0.5) * 2.0;
            float a = pow(max(0.0, 1.0 - d), 2.6) * uGlow;
            float core = pow(max(0.0, 1.0 - d * 4.0), 3.0) * uGlow;
            gl_FragColor = vec4(uColor * (a * 0.9 + core * 2.5), 1.0);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    [],
  );

  useFrame(({ camera }) => {
    material.uniforms.uGlow.value = frameSample.glow;
    mesh.current?.quaternion.copy(camera.quaternion);
  });

  return (
    <mesh ref={mesh} position={SUN_POSITION} scale={900} material={material} renderOrder={-1}>
      <planeGeometry />
    </mesh>
  );
}

const PUFFS = 16;

/** Columna de humo del volcán de Fuego (reutiliza el material de nubes). */
function Fumarole() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const fuego = VOLCANOES[1];
  const top = useMemo(() => new THREE.Vector3(fuego.x, terrainHeight(fuego.x, fuego.z), fuego.z), [fuego]);
  const material = useMemo(() => {
    const m = createCloudMaterial();
    m.uniforms.uOpacity.value = 0.55;
    m.uniforms.uNearFade.value.set(0, 1);
    return m;
  }, []);
  const seeds = useMemo(() => {
    const rand = mulberry32(7);
    return new Float32Array(Array.from({ length: PUFFS }, () => rand()));
  }, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    material.uniforms.uTime.value = t;
    material.uniforms.uLight.value.copy(frameSample.fog).lerp(WHITE, 0.25);
    material.uniforms.uShadow.value.copy(frameSample.fog).multiplyScalar(0.6);
    if (!mesh.current) return;
    for (let i = 0; i < PUFFS; i++) {
      const life = (t * 0.035 + seeds[i]) % 1;
      const s = 10 + life * 55;
      dummy.position.set(top.x + life * 70 + Math.sin(seeds[i] * 20) * 6, top.y + 4 + life * 70, top.z + life * 20);
      dummy.scale.set(s, s * 0.8, 1);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, material, PUFFS]} frustumCulled={false}>
      <planeGeometry>
        <instancedBufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </planeGeometry>
    </instancedMesh>
  );
}

const WHITE = new THREE.Color("#ffffff");
