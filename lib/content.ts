export const profile = {
  name: "Erick Guerra",
  fullName: "Erick Antonio Guerra Illescas",
  role: "Ingeniería en Ciencias de la Computación y Tecnologías de la Información",
  school: "Universidad del Valle de Guatemala",
  location: "Ciudad de Guatemala",
  email: "eagi578@gmail.com",
  links: {
    github: "https://github.com/erickguerra2",
    linkedin: "https://www.linkedin.com/in/erick-guerra-951797239/",
    instagram: "https://www.instagram.com/erick_guerra2/",
  },
};

export type Project = {
  title: string;
  description: string;
  technologies: string[];
  github: string;
  demo?: string;
  video?: string;
  /** Proyecto en equipo (se indica en la tarjeta). */
  team?: boolean;
};

/** Cuarto año (2026): los proyectos más recientes y completos. */
export const featuredProjects: Project[] = [
  {
    title: "Satellite Ops Assistant",
    description:
      "Chatbot de consola que usa a Claude como cerebro y habla MCP con varios servidores. El cliente JSON-RPC 2.0 está hecho a mano (stdio y Streamable HTTP). Incluye mi propio servidor sat-track-mcp: pases visibles de satélites, riesgo de conjunción y parámetros orbitales con TLEs en vivo y SGP4.",
    technologies: ["Python", "MCP", "Claude API", "Skyfield"],
    github: "https://github.com/erickguerra2/Proyecto-1-Redes",
  },
  {
    title: "Tracker de órbitas",
    description:
      "Backend de un dashboard de telemetría orbital: propaga órbitas con SGP4, cachea los TLE de CelesTrak 24 h con respaldo local y expone una API tipada y probada.",
    technologies: ["FastAPI", "Skyfield", "Pydantic", "pytest"],
    github: "https://github.com/erickguerra2/tracker-orbitas",
  },
  {
    title: "Inventario Sagrada Familia",
    description:
      "Sistema de inventario de uniformes y bolsas de útiles para un colegio real, usado por dirección y docentes: API en Node con validación Zod y OpenAPI, frontend en React y PostgreSQL.",
    technologies: ["TypeScript", "React", "Node.js", "PostgreSQL"],
    github: "https://github.com/erickguerra2/inventarioSF2",
  },
  {
    title: "Monstruos con GANs",
    description:
      "DCGAN que genera monstruos de mazmorra en pixel art a partir de sprites de Dungeon Crawl, con experimentos de hinge loss y normalización espectral. Proyecto de Deep Learning en equipo.",
    technologies: ["PyTorch", "Deep Learning", "Jupyter"],
    github: "https://github.com/erickguerra2/Proyecto2_Deep",
    team: true,
  },
  {
    title: "Fuerza bruta DES con MPI",
    description:
      "Búsqueda paralela de la llave de un mensaje cifrado con DES: versión secuencial contra MPI, comparando el reparto por bloques y el cíclico entre procesos.",
    technologies: ["C", "MPI", "OpenSSL"],
    github: "https://github.com/erickguerra2/Proyecto2_Paralela",
  },
];

/** Tercer año y antes: proyectos que siguen valiendo la pena. */
export const archiveProjects: Project[] = [
  {
    title: "SpaceTravel",
    description:
      "Sistema planetario con un software renderer propio en CPU: planetas con órbitas, nave, warp y skybox.",
    technologies: ["Rust", "Gráficas"],
    github: "https://github.com/erickguerra2/SpaceTravel",
    video: "https://www.youtube.com/watch?v=Q3tDOHBYDII",
  },
  {
    title: "SocialGraph",
    description:
      "Red social modelada como grafo en Neo4j con consultas Cypher, influence score y detección de comunidades.",
    technologies: ["Neo4j", "Express", "React"],
    github: "https://github.com/erickguerra2/Proyecto2_DB",
    video: "https://www.youtube.com/watch?v=4gMY9j_q3IA",
  },
  {
    title: "Raytracer",
    description: "Raytracer con materiales, texturas, skybox y varias luces, paralelizado con rayon.",
    technologies: ["Rust", "raylib", "rayon"],
    github: "https://github.com/erickguerra2/Proyecto-2_Raytracing",
  },
  {
    title: "Generador de parsers",
    description:
      "Genera analizadores sintácticos LL(1), SLR(1) y LALR a partir de archivos .yal y .yapar, con interfaz gráfica.",
    technologies: ["Python", "Compiladores"],
    github: "https://github.com/erickguerra2/Proyecto-fase-2-compis",
    team: true,
  },
  {
    title: "Laberintos e IA",
    description:
      "Genera laberintos con Kruskal y Prim y los resuelve con BFS, DFS, UCS y A*, con visualización animada.",
    technologies: ["Python", "Búsqueda"],
    github: "https://github.com/erickguerra2/Proyecto2-IA",
  },
  {
    title: "Sistema solar procedural",
    description: "Sol, planetas rocosos, helados y un gigante gaseoso con anillos generados solo con shaders por color.",
    technologies: ["Rust", "raylib", "Shaders"],
    github: "https://github.com/erickguerra2/Proyecto_3_graficas",
  },
  {
    title: "Sistema de Notas",
    description: "Gestión académica para un colegio: CRUD de estudiantes y notas con dashboard. Proyecto grupal.",
    technologies: ["Laravel", "Vue.js", "PostgreSQL"],
    github: "https://github.com/erickguerra2/sistema-cc-sagrada-familia-2",
    team: true,
  },
  {
    title: "Nuestras Películas",
    description: "Control de películas vistas en pareja, sincronizado en tiempo real entre dispositivos.",
    technologies: ["React", "Firebase", "Tailwind"],
    github: "https://github.com/erickguerra2/Control-pel-culas",
  },
];

/** Primeros laboratorios de desarrollo web. */
export const otherProjects: Project[] = [
  {
    title: "Calculadora con React",
    description: "Calculadora con pruebas unitarias.",
    technologies: ["React", "Vitest"],
    github: "https://github.com/erickguerra2/Calculadora",
    demo: "https://23208.dernait.com/Calculadora/",
  },
  {
    title: "Juego de memoria",
    description: "Juego de memoria con hooks y componentes funcionales.",
    technologies: ["React"],
    github: "https://github.com/erickguerra2/lab6-react",
    demo: "https://23208.dernait.com/lab6-react/",
  },
  {
    title: "Chat con JavaScript",
    description: "Chat sin librerías usando fetch contra una API REST.",
    technologies: ["JavaScript"],
    github: "https://github.com/erickguerra2/lab5-js",
  },
  {
    title: "Imagen con HTML y CSS",
    description: "Ilustración compleja hecha solo con HTML y CSS.",
    technologies: ["CSS"],
    github: "https://github.com/erickguerra2/lab4-css",
    demo: "https://23208.dernait.com/lab4-css/",
  },
  {
    title: "Historia no lineal",
    description: "Historia interactiva navegable solo con HTML.",
    technologies: ["HTML"],
    github: "https://github.com/erickguerra2/lab3",
    demo: "https://23208.dernait.com/lab3/",
  },
];

export const education = [
  {
    title: "Ingeniería en Ciencias de la Computación y TI",
    place: "Universidad del Valle de Guatemala",
    period: "2023 — Presente",
    description:
      "Programación, desarrollo web y tecnologías emergentes. Proyectos académicos y colaborativos.",
  },
  {
    title: "Bachiller en Ciencias y Letras con Orientación en Computación",
    place: "Colegio Suizo Americano",
    period: "2021 — 2022",
    description:
      "Formación en ciencias, matemáticas y computación; pensamiento analítico y resolución de problemas.",
  },
];

export const skills: Record<string, string[]> = {
  Frontend: ["JavaScript", "TypeScript", "React", "Vue.js", "HTML", "CSS", "Tailwind"],
  Backend: ["Node.js", "Express", "FastAPI", "Laravel", "Python", "Rust", "C"],
  "Datos e IA": ["PostgreSQL", "Neo4j", "Firebase", "PyTorch"],
  Herramientas: ["Git", "Docker", "Vite", "MCP", "MPI"],
};

export const about = [
  "Tengo 22 años. Nací en Chiquimula y desde los cinco años vivo en Ciudad de Guatemala, donde descubrí mi interés por la tecnología. Me apasiona entender cómo funcionan las cosas, sobre todo en el mundo digital, y disfruto aprender lenguajes y herramientas para resolver problemas de forma eficiente y creativa.",
  "Más allá de lo académico, me apasiona el espacio y sus misterios. Mi meta es conectar la computación con la exploración del universo.",
  "También disfruto el ciclismo, la naturaleza, el fútbol, las series y películas, y mantenerme al tanto de la actualidad.",
];

/**
 * Globo del acto 2: cada punto es tierra firme (los puntos dibujan los
 * continentes) y cada arco une Ciudad de Guatemala con un lugar clave de la
 * exploración espacial.
 */
export const cities = {
  origin: { name: "Ciudad de Guatemala", lat: 14.6349, lng: -90.5069 },
  targets: [
    { name: "Houston", lat: 29.7604, lng: -95.3698, reason: "Control de misión de la NASA" },
    { name: "Cabo Cañaveral", lat: 28.3922, lng: -80.6077, reason: "Lanzamientos a la Luna y Marte" },
    { name: "Washington D.C.", lat: 38.9072, lng: -77.0369, reason: "Sede de la NASA" },
    { name: "Kourou", lat: 5.236, lng: -52.769, reason: "Puerto espacial europeo" },
    { name: "Madrid", lat: 40.4168, lng: -3.7038, reason: "Antena de la Red de Espacio Profundo" },
    { name: "Tokio", lat: 35.6762, lng: 139.6503, reason: "Agencia espacial japonesa (JAXA)" },
  ],
};

/** Bitácora espacial: fotos propias de visitas a museos y centros espaciales. */
export const spacePhotos = [
  { src: "/img/bitacora/trajenasa.webp", caption: "Traje espacial", width: 675, height: 900 },
  { src: "/img/bitacora/jamesweb.webp", caption: "Telescopio James Webb", width: 675, height: 900 },
  { src: "/img/bitacora/nasa.webp", caption: "Goddard Space Flight Center", width: 675, height: 900 },
  { src: "/img/bitacora/iss.webp", caption: "Estación Espacial Internacional", width: 900, height: 675 },
  { src: "/img/bitacora/transbordador.webp", caption: "Transbordador Enterprise", width: 900, height: 675 },
];
