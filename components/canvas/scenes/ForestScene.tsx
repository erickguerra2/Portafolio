"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { band, FOREST_ORIGIN } from "@/lib/keyframes";
import { scrollStore } from "@/lib/scrollStore";
import { fbm2 } from "../shaders/noise";
import { mulberry32 } from "../shaders/clouds";
import Glow from "./Glow";

const SIZE = 1400;
const FX = FOREST_ORIGIN.x;

function groundHeight(x: number, z: number) {
  const lx = x - FX;
  // Colinas suaves; el claro central (por donde va la cámara) es más bajo.
  const hills = fbm2(lx * 0.004, z * 0.004, 4) * 30 + fbm2(lx * 0.02, z * 0.02, 2) * 3;
  const clearing = Math.exp(-(lx * lx) / (2 * 60 * 60));
  return hills * (1 - 0.6 * clearing);
}

const SUN_A = new THREE.Vector3(FX - 320, 150, -1250);
const SUN_B = new THREE.Vector3(FX + 380, 95, -1150);

type Props = { trees?: number; sparkles?: number };

/** Acto 4: bosque alienígena cálido bajo dos soles, con esporas bioluminiscentes. */
export default function ForestScene({ trees = 520, sparkles = 280 }: Props) {
  const ground = useMemo(() => {
    const g = new THREE.PlaneGeometry(SIZE, SIZE, 160, 160);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const a = new THREE.Color("#1d2a17");
    const b = new THREE.Color("#4a5a2a");
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + FX;
      const z = pos.getZ(i) - 200;
      const h = groundHeight(x, z);
      pos.setY(i, h);
      c.copy(a).lerp(b, THREE.MathUtils.clamp(0.5 + fbm2(x * 0.03, z * 0.03, 3), 0, 1));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  const { trunks, canopies } = useMemo(() => {
    const rand = mulberry32(314);
    const dummy = new THREE.Object3D();
    const trunkM: THREE.Matrix4[] = [];
    const canopyM: THREE.Matrix4[] = [];
    const canopyC: THREE.Color[] = [];
    const palette = ["#2e5a3a", "#3e6d45", "#23483b", "#56803d", "#6f8f3a", "#2f6b5e"].map((h) => new THREE.Color(h));
    let placed = 0;
    let guard = 0;
    while (placed < trees && guard++ < trees * 6) {
      const lx = (rand() - 0.5) * SIZE * 0.95;
      const z = -850 + rand() * 1150;
      // Mantener despejado el corredor de la cámara.
      if (Math.abs(lx) < 28 + rand() * 20 && z > -500) continue;
      const x = FX + lx;
      const y = groundHeight(x, z);
      const h = 16 + rand() * 34;
      dummy.position.set(x, y + h / 2, z);
      dummy.rotation.set(0, rand() * Math.PI, (rand() - 0.5) * 0.12);
      dummy.scale.set(1 + rand() * 0.6, h, 1 + rand() * 0.6);
      dummy.updateMatrix();
      trunkM.push(dummy.matrix.clone());

      const r = 5 + rand() * 9;
      dummy.position.set(x, y + h + r * 0.25, z);
      dummy.scale.set(r * (1 + rand() * 0.4), r * (0.45 + rand() * 0.3), r * (1 + rand() * 0.4));
      dummy.updateMatrix();
      canopyM.push(dummy.matrix.clone());
      canopyC.push(palette[Math.floor(rand() * palette.length)].clone().offsetHSL(0, 0, (rand() - 0.5) * 0.06));
      placed++;
    }
    return { trunks: trunkM, canopies: { matrices: canopyM, colors: canopyC } };
  }, [trees]);

  const rays = useRef<THREE.Group>(null);
  const rayMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color("#ffe2a8") } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            float edge = smoothstep(0.0, 0.35, vUv.x) * smoothstep(1.0, 0.65, vUv.x);
            float fall = smoothstep(0.0, 0.6, vUv.y);
            gl_FragColor = vec4(uColor, edge * fall * uOpacity * 0.18);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        fog: false,
      }),
    [],
  );

  const rayLayout = useMemo(() => {
    const rand = mulberry32(8);
    return Array.from({ length: 7 }, (_, i) => ({
      position: [FX - 60 + rand() * 120, 50, -60 - i * 70] as [number, number, number],
      scale: [18 + rand() * 22, 140, 1] as [number, number, number],
      rotation: [0, rand() * 0.6 - 0.3, 0.35] as [number, number, number],
    }));
  }, []);

  useFrame(({ clock }) => {
    rayMaterial.uniforms.uOpacity.value =
      band(scrollStore.progress, 0.87, 0.92) * (0.75 + 0.25 * Math.sin(clock.elapsedTime * 0.6));
  });

  const sunsOn = () => band(scrollStore.progress, 0.86, 0.9);

  return (
    <group>
      <mesh geometry={ground} position={[FX, 0, -200]}>
        <meshStandardMaterial vertexColors roughness={0.95} />
      </mesh>

      <instancedMesh
        args={[undefined, undefined, trunks.length]}
        ref={(m) => {
          if (!m) return;
          trunks.forEach((mat, i) => m.setMatrixAt(i, mat));
          m.instanceMatrix.needsUpdate = true;
        }}
      >
        <cylinderGeometry args={[0.35, 0.8, 1, 6]} />
        <meshStandardMaterial color="#2b2320" roughness={0.9} />
      </instancedMesh>

      <instancedMesh
        args={[undefined, undefined, canopies.matrices.length]}
        ref={(m) => {
          if (!m) return;
          canopies.matrices.forEach((mat, i) => {
            m.setMatrixAt(i, mat);
            m.setColorAt(i, canopies.colors[i]);
          });
          m.instanceMatrix.needsUpdate = true;
          if (m.instanceColor) m.instanceColor.needsUpdate = true;
        }}
      >
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial roughness={0.8} flatShading />
      </instancedMesh>

      <group ref={rays}>
        {rayLayout.map((r, i) => (
          <mesh key={i} material={rayMaterial} position={r.position} scale={r.scale} rotation={r.rotation}>
            <planeGeometry />
          </mesh>
        ))}
      </group>

      <Glow position={SUN_A} scale={700} color="#ffcf7a" intensity={sunsOn} />
      <Glow position={SUN_B} scale={420} color="#ff9e7a" intensity={sunsOn} core={5} />
      <directionalLight position={[SUN_B.x - FX, SUN_B.y, SUN_B.z]} color="#ff9e7a" intensity={0.9} />

      <Sparkles
        count={sparkles}
        scale={[170, 60, 560]}
        position={[FX, 26, -130]}
        size={5}
        speed={0.35}
        opacity={0.85}
        noise={1.2}
        color="#d6ffb0"
      />
    </group>
  );
}
