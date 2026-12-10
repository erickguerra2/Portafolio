"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { QuadraticBezierLine } from "@react-three/drei";
import * as THREE from "three";
import { band, GLOBE_CENTER, GLOBE_RADIUS } from "@/lib/keyframes";
import { scrollStore, actRanges } from "@/lib/scrollStore";
import { cities } from "@/lib/content";
import { LANDMASK_B64, LANDMASK_H, LANDMASK_W } from "@/lib/landmask";

const R = GLOBE_RADIUS;
const ORBIT = actRanges[1];

/** (lat, lng) en grados → posición sobre la esfera. */
function latLngToVec3(lat: number, lng: number, radius: number, out = new THREE.Vector3()) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lng + 180);
  return out.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

function decodeLandmask() {
  const bin = atob(LANDMASK_B64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return (lat: number, lng: number) => {
    const x = Math.min(LANDMASK_W - 1, Math.floor(((lng + 180) / 360) * LANDMASK_W));
    const y = Math.min(LANDMASK_H - 1, Math.floor(((90 - lat) / 180) * LANDMASK_H));
    const i = y * LANDMASK_W + x;
    return (bytes[i >> 3] >> (i & 7)) & 1;
  };
}

type Props = { samples?: number };

/** Acto 2: la Tierra como esfera de puntos metálicos, con arcos desde Ciudad de Guatemala. */
export default function GlobeScene({ samples = 45000 }: Props) {
  const group = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);

  const landGeometry = useMemo(() => {
    const isLand = decodeLandmask();
    const golden = Math.PI * (3 - Math.sqrt(5));
    const pts: number[] = [];
    const v = new THREE.Vector3();
    for (let i = 0; i < samples; i++) {
      const y = 1 - (2 * (i + 0.5)) / samples;
      const lat = THREE.MathUtils.radToDeg(Math.asin(y));
      const lng = ((THREE.MathUtils.radToDeg(i * golden) % 360) + 360) % 360 - 180;
      if (!isLand(lat, lng)) continue;
      latLngToVec3(lat, lng, R, v);
      pts.push(v.x, v.y, v.z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [samples]);

  const pointsMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uOpacity: { value: 0 },
          uSize: { value: 1.3 },
          uPixelRatio: { value: 1 },
          uLightDir: { value: new THREE.Vector3(-0.5, 0.45, 0.75).normalize() },
          uColor: { value: new THREE.Color("#c9d2de") },
        },
        vertexShader: /* glsl */ `
          uniform float uSize;
          uniform float uPixelRatio;
          uniform vec3 uLightDir;
          varying float vLight;
          varying float vFresnel;
          void main() {
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vec3 n = normalize(mat3(modelMatrix) * normalize(position));
            vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
            vLight = max(dot(n, uLightDir), 0.0);
            vFresnel = 1.0 - max(dot(n, viewDir), 0.0);
            vec4 mv = viewMatrix * worldPos;
            gl_PointSize = uSize * uPixelRatio * (300.0 / -mv.z);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          uniform vec3 uColor;
          varying float vLight;
          varying float vFresnel;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            vec3 col = uColor * (0.22 + vLight * 0.95);
            col += vec3(0.55, 0.68, 0.9) * pow(vFresnel, 2.5) * 0.7;
            gl_FragColor = vec4(col, uOpacity * smoothstep(0.5, 0.3, d));
          }
        `,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  const haloMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color("#7d9ad6") } },
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewDir = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          uniform vec3 uColor;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            // Cara trasera del cascarón: 0 en su silueta, máximo junto al borde del planeta
            // (para un cascarón de escala 1.1 el borde del planeta está en ~0.42).
            float facing = -dot(normalize(vNormal), normalize(vViewDir));
            float i = pow(smoothstep(0.0, 0.42, facing), 2.2);
            gl_FragColor = vec4(uColor * i * 0.85, 1.0) * uOpacity;
          }
        `,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  const coreMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#070a11",
        metalness: 0.6,
        roughness: 0.5,
        transparent: true,
        opacity: 0,
      }),
    [],
  );

  const arcs = useMemo(() => {
    const origin = latLngToVec3(cities.origin.lat, cities.origin.lng, R);
    return cities.targets.map((c) => {
      const end = latLngToVec3(c.lat, c.lng, R);
      const dist = origin.distanceTo(end);
      const mid = origin.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(R + dist * 0.35);
      return { name: c.name, start: origin, end, mid };
    });
  }, []);

  const markers = useMemo(
    () => [cities.origin, ...cities.targets].map((c) => latLngToVec3(c.lat, c.lng, R * 1.005)),
    [],
  );

  const arcRefs = useRef<(THREE.Object3D | null)[]>([]);
  const markerRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock, gl }, delta) => {
    const p = scrollStore.progress;
    const opacity = band(p, 0.255, 0.295) * (1 - band(p, 0.515, 0.535));
    if (group.current) group.current.visible = opacity > 0.001;
    if (opacity <= 0.001) return;

    pointsMaterial.uniforms.uOpacity.value = opacity;
    pointsMaterial.uniforms.uPixelRatio.value = gl.getPixelRatio();
    haloMaterial.uniforms.uOpacity.value = opacity;
    coreMaterial.opacity = opacity;

    // Rotación ligada al scroll del acto 2 + deriva lenta.
    const orbit = THREE.MathUtils.clamp((p - ORBIT[0]) / (ORBIT[1] - ORBIT[0]), 0, 1);
    if (spin.current) spin.current.rotation.y = -orbit * Math.PI * 0.55 - clock.elapsedTime * 0.008;

    // Arcos: aparecen escalonados y su trazo "viaja".
    const arcsIn = band(p, 0.3, 0.36);
    arcRefs.current.forEach((line, i) => {
      if (!line) return;
      const mat = (line as unknown as { material: THREE.Material & { dashOffset: number; opacity: number } }).material;
      mat.dashOffset -= delta * 6;
      mat.opacity = opacity * band(arcsIn, i * 0.08, i * 0.08 + 0.4);
    });
    markerRefs.current.forEach((m, i) => {
      if (!m) return;
      const pulse = 1 + Math.sin(clock.elapsedTime * 2.4 + i) * 0.35;
      m.scale.setScalar((i === 0 ? 1.8 : 1) * pulse);
      (m.material as THREE.MeshBasicMaterial).opacity = opacity;
    });
  });

  return (
    <group ref={group} position={GLOBE_CENTER} rotation={[0.18, 0, 0]} visible={false}>
      <mesh material={haloMaterial} scale={1.1}>
        <sphereGeometry args={[R, 64, 64]} />
      </mesh>
      <group ref={spin}>
        <mesh material={coreMaterial}>
          <sphereGeometry args={[R * 0.985, 64, 64]} />
        </mesh>
        <points geometry={landGeometry} material={pointsMaterial} />
        {arcs.map((a, i) => (
          <QuadraticBezierLine
            key={a.name}
            ref={(el) => {
              arcRefs.current[i] = el as unknown as THREE.Object3D;
            }}
            start={a.start}
            end={a.end}
            mid={a.mid}
            color="#e8c48a"
            lineWidth={1.4}
            dashed
            dashSize={4}
            gapSize={2.5}
            transparent
            opacity={0}
            depthWrite={false}
            toneMapped={false}
          />
        ))}
        {markers.map((m, i) => (
          <mesh
            key={i}
            position={m}
            ref={(el) => {
              markerRefs.current[i] = el;
            }}
          >
            <sphereGeometry args={[0.7, 12, 12]} />
            <meshBasicMaterial color={i === 0 ? "#ffd59a" : "#ffffff"} transparent opacity={0} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
