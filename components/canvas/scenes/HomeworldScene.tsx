"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { band, FOREST_ORIGIN } from "@/lib/keyframes";
import { scrollStore } from "@/lib/scrollStore";
import { fbm2 } from "../shaders/noise";
import { mulberry32 } from "../shaders/clouds";
import Glow from "./Glow";
import Sky from "./homeworld/Sky";
import { skyChunk } from "./homeworld/sky";

const SIZE = 1600;
const FX = FOREST_ORIGIN.x;
const LAKE = { x: FX + 10, z: -330, w: 420, d: 300 };

function groundHeight(x: number, z: number) {
  const lx = x - FX;
  const hills = fbm2(lx * 0.0035, z * 0.0035, 4) * 46 + fbm2(lx * 0.018, z * 0.018, 2) * 3;
  // Claro por donde pasa la cámara y cuenca del lago.
  const clearing = Math.exp(-(lx * lx) / (2 * 70 * 70));
  const ex = (x - LAKE.x) / (LAKE.w * 0.5);
  const ez = (z - LAKE.z) / (LAKE.d * 0.5);
  const basin = Math.exp(-(ex * ex + ez * ez) * 1.6);
  return hills * (1 - 0.6 * clearing) - basin * 26 + 4;
}
const LAKE_LEVEL = -6;

const SUN_A = new THREE.Vector3(FX - 380, 40, -1300);
const SUN_B = new THREE.Vector3(FX - 250, 28, -1250);

type Props = { plants?: number; sparkles?: number; lowPower?: boolean };

/**
 * Acto 4 · Nuevo hogar: noche en un planeta habitable. Colinas en silueta,
 * un lago que refleja el cielo, flora bioluminiscente y, arriba, nebulosas,
 * la Vía Láctea, una galaxia espiral y un gigante gaseoso con anillos.
 */
export default function HomeworldScene({ plants = 420, sparkles = 260, lowPower = false }: Props) {
  const visible = () => band(scrollStore.progress, 0.85, 0.89);

  const ground = useMemo(() => {
    const g = new THREE.PlaneGeometry(SIZE, SIZE, 180, 180);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const a = new THREE.Color("#07080f");
    const b = new THREE.Color("#1a1530");
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + FX;
      const z = pos.getZ(i) - 300;
      pos.setY(i, groundHeight(x, z));
      c.copy(a).lerp(b, THREE.MathUtils.clamp(0.5 + fbm2(x * 0.02, z * 0.02, 3), 0, 1));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  // Lago: refleja el mismo cielo (dirección reflejada) con ondas suaves.
  const lake = useMemo(
    () =>
      new THREE.ShaderMaterial({
        defines: { SKY_OCTAVES: lowPower ? 2 : 4 },
        uniforms: { uTime: { value: 0 }, uVisible: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorld = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uVisible;
          varying vec3 vWorld;
          ${skyChunk}
          void main() {
            vec3 view = normalize(vWorld - cameraPosition);
            vec2 q = vWorld.xz * 0.05;
            vec3 n = normalize(vec3(
              snoise(vec3(q, uTime * 0.15)) * 0.04,
              1.0,
              snoise(vec3(q + 7.0, uTime * 0.15)) * 0.04));
            vec3 r = reflect(view, n);
            float fres = 0.25 + 0.75 * pow(1.0 - max(0.0, -view.y), 4.0);
            vec3 col = skyColor(normalize(r)) * fres * 0.9 + vec3(0.01, 0.01, 0.025);
            float dist = length(vWorld - cameraPosition);
            col *= exp(-dist * 0.0012);
            gl_FragColor = vec4(col * uVisible, 1.0);
          }
        `,
        fog: false,
      }),
    [lowPower],
  );

  const { stems, bulbs } = useMemo(() => {
    const rand = mulberry32(2024);
    const dummy = new THREE.Object3D();
    const stemM: THREE.Matrix4[] = [];
    const bulbM: THREE.Matrix4[] = [];
    const bulbC: THREE.Color[] = [];
    const palette = ["#4ff7d8", "#58c8ff", "#ffb35c", "#c77dff", "#7dffa0"].map((h) => new THREE.Color(h));
    let guard = 0;
    while (stemM.length < plants && guard++ < plants * 8) {
      const lx = (rand() - 0.5) * SIZE * 0.8;
      const z = -900 + rand() * 1250;
      if (Math.abs(lx) < 24 + rand() * 18 && z > -520) continue; // corredor de la cámara
      const x = FX + lx;
      const ex = (x - LAKE.x) / (LAKE.w * 0.5);
      const ez = (z - LAKE.z) / (LAKE.d * 0.5);
      if (ex * ex + ez * ez < 0.75) continue; // no dentro del lago
      const y = groundHeight(x, z);
      const h = 7 + rand() * 26;
      const lean = (rand() - 0.5) * 0.35;
      const yaw = rand() * Math.PI * 2;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, yaw, lean);
      dummy.scale.set(0.8 + rand() * 0.8, h, 0.8 + rand() * 0.8);
      dummy.updateMatrix();
      stemM.push(dummy.matrix.clone());

      // Bulbo en la punta (la curva del tallo termina en (1.4, 1, 0) local).
      const tip = new THREE.Vector3(1.4, 1, 0).applyMatrix4(dummy.matrix);
      const r = 0.6 + rand() * 1.3;
      dummy.position.copy(tip);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(r, r * 1.3, r);
      dummy.updateMatrix();
      bulbM.push(dummy.matrix.clone());
      bulbC.push(palette[Math.floor(rand() * palette.length)].clone().multiplyScalar(1.6 + rand() * 1.4));
    }
    return { stems: stemM, bulbs: { matrices: bulbM, colors: bulbC } };
  }, [plants]);

  const stemGeometry = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.2, 0.6, 0),
      new THREE.Vector3(1.4, 1, 0),
    );
    // Se escala en Y por instancia (altura); el radio queda casi fijo.
    return new THREE.TubeGeometry(curve, 10, 0.22, 5, false);
  }, []);

  useFrame(({ clock }) => {
    lake.uniforms.uTime.value = clock.elapsedTime;
    lake.uniforms.uVisible.value = visible();
  });

  return (
    <group>
      <Sky visible={visible} lowPower={lowPower} />

      <mesh geometry={ground} position={[FX, 0, -300]}>
        <meshStandardMaterial vertexColors roughness={1} />
      </mesh>

      <mesh material={lake} position={[LAKE.x, LAKE_LEVEL, LAKE.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[LAKE.w * 1.3, LAKE.d * 1.3]} />
      </mesh>

      <instancedMesh
        args={[stemGeometry, undefined, stems.length]}
        ref={(m) => {
          if (!m) return;
          stems.forEach((mat, i) => m.setMatrixAt(i, mat));
          m.instanceMatrix.needsUpdate = true;
        }}
      >
        <meshStandardMaterial color="#0b0a14" roughness={0.9} />
      </instancedMesh>

      <instancedMesh
        args={[undefined, undefined, bulbs.matrices.length]}
        ref={(m) => {
          if (!m) return;
          bulbs.matrices.forEach((mat, i) => {
            m.setMatrixAt(i, mat);
            m.setColorAt(i, bulbs.colors[i]);
          });
          m.instanceMatrix.needsUpdate = true;
          if (m.instanceColor) m.instanceColor.needsUpdate = true;
        }}
      >
        <sphereGeometry args={[1, 12, 10]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Los dos soles, ya casi puestos sobre el horizonte. */}
      <Glow position={SUN_A} scale={260} color="#ffb36b" intensity={() => visible() * 0.8} />
      <Glow position={SUN_B} scale={170} color="#ff7a6b" intensity={() => visible() * 0.7} core={5} />
      <directionalLight position={[-300, 60, -800]} color="#8a6cff" intensity={0.6} />

      <Sparkles
        count={sparkles}
        scale={[200, 50, 620]}
        position={[FX, 18, -160]}
        size={4}
        speed={0.3}
        opacity={0.9}
        noise={1.2}
        color="#9ffff0"
      />
    </group>
  );
}
