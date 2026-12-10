# Portafolio de Erick Guerra

**🚀 Visítalo en vivo: [erick-guerra.netlify.app](https://erick-guerra.netlify.app)**

![Erick Guerra — Un viaje por el código y el espacio](https://erick-guerra.netlify.app/opengraph-image)

---

## Descripción

Mi portafolio personal como un viaje en 3D guiado por el scroll: despega desde los volcanes de Guatemala, atraviesa las nubes, orbita la Tierra, salta por un warp y llega a dos exoplanetas ficticios: un mundo océano y un nuevo hogar bajo un cielo de nebulosas. En el camino aparecen mi trayectoria, mi stack, mis proyectos, una bitácora espacial con la imagen del día de la NASA y mi contacto.

Todo el contenido es HTML real (legible y accesible sin WebGL); las escenas 3D son procedurales, sin modelos externos.

---

## Tecnologías usadas

* **Next.js (App Router) + TypeScript**, exportado como sitio estático.
* **Tailwind CSS** para la interfaz editorial.
* **three.js + React Three Fiber + drei** y **postprocessing** para las escenas y shaders GLSL.
* **GSAP + ScrollTrigger** y **Lenis** para el scroll suave y las animaciones sincronizadas.
* **API APOD de la NASA** para la imagen del día.

---

## Características principales

* Cámara que recorre una curva de keyframes ligada al scroll, con transiciones de niebla, warp y destellos.
* Navbar con anclas a cada acto e indicador circular de progreso.
* Bitácora espacial: la imagen astronómica del día de la NASA junto a mis fotos de museos y centros espaciales.
* Títulos con reveal por máscara y letter-spacing que se expande con el scroll.
* Rendimiento adaptativo (DPR dinámico y menos efectos en equipos lentos).
* Respeta `prefers-reduced-motion` y tiene un fondo de respaldo sin WebGL.
* Metadatos, imagen Open Graph y favicon propios.

---

## Variables de entorno

Copia `.env.example` a `.env.local` y pon tu llave de [api.nasa.gov](https://api.nasa.gov/) en `NEXT_PUBLIC_NASA_API_KEY` (sin ella se usa `DEMO_KEY`, con límite de peticiones). En Netlify se configura en *Site configuration → Environment variables*. Como es una variable `NEXT_PUBLIC_`, se incrusta al compilar: después de agregarla o cambiarla hay que volver a desplegar (*Deploys → Trigger deploy*).

---

## Instalación y uso

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/erickguerra2/Portafolio.git
   ```
2. Entrar al directorio del proyecto:

   ```bash
   cd Portafolio
   ```
3. Instalar dependencias:

   ```bash
   npm install
   ```
4. Ejecutar el servidor de desarrollo:

   ```bash
   npm run dev
   ```
5. Abrir en el navegador la URL que aparece en consola (por defecto `http://localhost:3000`).

---

## Construcción para producción

Para generar los archivos optimizados para producción:

```bash
npm run build
```

Los archivos resultantes estarán en la carpeta `out`, listos para desplegar.

---

## Estructura del proyecto

```
/app                  # Rutas de Next.js (layout, página, estilos globales)
/components
  /canvas             # Canvas 3D y escenas (React Three Fiber)
  /providers          # Smooth scroll (Lenis + GSAP ScrollTrigger)
  /ui                 # Interfaz editorial
/lib                  # Contenido, actos y estado de scroll
/public               # Recursos estáticos
next.config.ts        # Configuración de Next.js
```

---

## Contribuciones

Este proyecto es personal, pero si deseas aportar ideas o mejoras, eres bienvenido a hacer un fork y enviar pull requests.

---

## Contacto

* **Erick Guerra**
* Email: [eagi578@gmail.com](mailto:eagi578@gmail.com)
* LinkedIn: [linkedin.com/in/erick-guerra-951797239](https://linkedin.com/in/erick-guerra-951797239)
* GitHub: [github.com/erickguerra2](https://github.com/erickguerra2)
* Portafolio: [erick-guerra.netlify.app](https://erick-guerra.netlify.app)

---
