# PLAN — Portafolio "3D Scrollytelling": un viaje espacial

Stack: Next.js (App Router, export estático) + TypeScript + Tailwind · three.js con @react-three/fiber, drei y postprocessing · GSAP + ScrollTrigger · Lenis.

## Narrativa
Un viaje que parte de Guatemala y termina en exoplanetas ficticios. Cada acto cuenta una parte de mi historia.

| Acto | Escena 3D | Contenido |
|---|---|---|
| 01 · Despegue | Volcanes nocturnos con cima dorada; la cámara asciende atravesando nubes hasta el espacio | Hero |
| 02 · Órbita | Tierra metálica de puntos, arcos desde Ciudad de Guatemala, panel APOD de NASA | Experiencia + stack |
| ↯ Warp | Túnel de estrellas | Transición |
| 03 · Mundo océano | Océano alienígena con olas Gerstner, dos lunas, nave procedural | Proyectos |
| 04 · Nuevo hogar | Exoplaneta con dos soles, bosque y esporas bioluminiscentes | Sobre mí + contacto |

## Arquitectura
- `components/providers/SmoothScroll.tsx`: Lenis sincronizado con `gsap.ticker` y `ScrollTrigger.update`.
- `lib/scrollStore.ts`: estado mutable `{ progress, act, actProgress, velocity }`. Lo escribe ScrollTrigger y lo lee `useFrame`, así que no hay re-renders de React.
- `components/canvas/*`: `<Canvas>` fijo (`fixed inset-0`), cámara sobre la curva de keyframes, atmósfera interpolada y escenas por acto. Solo se renderiza el acto actual ± 1.
- `components/ui/*`: navbar, títulos, rombos ◇, hairlines e indicador circular de progreso.
- `lib/content.ts`: textos y datos del portafolio.

## Fases
1. **Setup + Lenis + GSAP ScrollTrigger base.** Migrar de Vite a Next.js, smooth scroll, store de progreso, secciones y canvas de prueba.
2. **Actos 1 y 2.** Terreno procedural, nubes y niebla, ascenso al espacio, globo de puntos con arcos y APOD.
3. **Warp + actos 3 y 4.** Túnel warp, océano con shader, nave, bosque con dos soles y partículas, y transiciones de cámara continuas.
4. **UI editorial y optimización.** Títulos con letter-spacing en scrub, micro-UI, textos sincronizados, rendimiento adaptativo, reduced-motion, fallback sin WebGL y SEO.

## Verificación
`npm run lint` · `npx tsc --noEmit` · `npm run build` · capturas con Playwright en varios puntos del scroll · medición de FPS.
