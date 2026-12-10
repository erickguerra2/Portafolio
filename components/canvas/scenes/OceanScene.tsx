"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { band, frameSample, OCEAN_ORIGIN } from "@/lib/keyframes";
import { actRanges, scrollStore } from "@/lib/scrollStore";
import { createOceanMaterial } from "../shaders/ocean";
import { glslNoise } from "../shaders/noise";
import Spaceship from "./Spaceship";

const ACT = actRanges[3];
const SIZE = 1500;

type Props = { segments?: number };

/** Acto 3: océano alienígena tormentoso, dos lunas y la nave planeando sobre las olas. */
export default function OceanScene({ segments = 256 }: Props) {
  const ocean = useMemo(() => createOceanMaterial(), []);
  const ship = useRef<THREE.Group>(null);
  const flash = useRef({ value: 0, next: 4 });

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    ocean.uniforms.uTime.value = t;
    ocean.uniforms.uSky.value.copy(frameSample.bg);
    ocean.uniforms.uSunColor.value.copy(frameSample.sunColor);

    // Relámpagos ocasionales en la tormenta.
    const f = flash.current;
    if (t > f.next) {
      f.value = 1;
      f.next = t + 5 + Math.random() * 7;
    }
    f.value = Math.max(0, f.value - delta * 3.5);
    const strike = f.value * (0.6 + 0.4 * Math.sin(t * 60));
    ocean.uniforms.uFlash.value = strike;

    // La nave avanza con el scroll del acto (z: +200 → -500) y cabecea con las olas.
    const s = THREE.MathUtils.clamp((scrollStore.progress - ACT[0]) / (ACT[1] - ACT[0]), 0, 1);
    if (ship.current) {
      const z = OCEAN_ORIGIN.z + 200 - s * 700;
      const x = OCEAN_ORIGIN.x + Math.sin(s * 3.2) * 18;
      ship.current.position.set(x, 13 + Math.sin(t * 1.3) * 0.8, z);
      ship.current.rotation.set(Math.sin(t * 0.9) * 0.05, -Math.cos(s * 3.2) * 0.18, Math.sin(t * 1.1) * 0.08 - Math.cos(s * 3.2) * 0.25);
    }
  });

  return (
    <group>
      <mesh material={ocean} position={[OCEAN_ORIGIN.x, 0, OCEAN_ORIGIN.z - 100]} rotation={[-Math.PI / 2, 0, 0]} frustumCulled={false}>
        <planeGeometry args={[SIZE, SIZE, segments, segments]} />
      </mesh>
      <Spaceship ref={ship} />
      <Moon position={[OCEAN_ORIGIN.x - 650, 380, OCEAN_ORIGIN.z - 1500]} radius={170} color="#cfc8e8" seed={1} />
      <Moon position={[OCEAN_ORIGIN.x + 520, 250, OCEAN_ORIGIN.z - 1350]} radius={68} color="#e9c9b0" seed={7} />
    </group>
  );
}

type MoonProps = { position: [number, number, number]; radius: number; color: string; seed: number };

/** Luna con iluminación lateral y "cráteres" de ruido; ignora la niebla para recortarse en el cielo. */
function Moon({ position, radius, color, seed }: MoonProps) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uSeed: { value: seed },
          uLight: { value: new THREE.Vector3(0.8, 0.35, 0.5).normalize() },
          uFogColor: { value: new THREE.Color() },
          uVisible: { value: 1 },
        },
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          varying vec3 vPos;
          void main() {
            vNormal = normalize(mat3(modelMatrix) * normal);
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uSeed;
          uniform vec3 uLight;
          uniform vec3 uFogColor;
          uniform float uVisible;
          varying vec3 vNormal;
          varying vec3 vPos;
          ${glslNoise}
          void main() {
            vec3 dir = normalize(vPos);
            float craters = fbm(dir * 3.0 + uSeed) * 0.5 + 0.5;
            float light = smoothstep(-0.15, 0.6, dot(normalize(vNormal), uLight));
            vec3 col = uColor * mix(0.55, 1.0, craters) * (0.06 + light * 0.94);
            // Las lunas ignoran la niebla de distancia, pero se funden con ella en las transiciones.
            gl_FragColor = vec4(mix(uFogColor, col, uVisible), 1.0);
            // Misma conversión de color que el fondo de la escena (sin tone mapping).
            #include <colorspace_fragment>
          }
        `,
        fog: false,
        toneMapped: false,
      }),
    [color, seed],
  );

  useFrame(() => {
    const p = scrollStore.progress;
    material.uniforms.uFogColor.value.copy(frameSample.fog);
    material.uniforms.uVisible.value = band(p, 0.55, 0.585) * (1 - band(p, 0.805, 0.835));
  });

  return (
    <mesh position={position} material={material}>
      <sphereGeometry args={[radius, 48, 48]} />
    </mesh>
  );
}
