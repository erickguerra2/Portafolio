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
};

export const featuredProjects: Project[] = [
  {
    title: "SpaceTravel",
    description:
      "Sistema planetario renderizado con un software renderer propio en CPU, sin GPU: sol, planetas con órbitas y rotación, nave que sigue a la cámara, warp y skybox cúbico.",
    technologies: ["Rust", "Computación gráfica"],
    github: "https://github.com/erickguerra2/SpaceTravel",
    video: "https://www.youtube.com/watch?v=Q3tDOHBYDII",
  },
  {
    title: "SocialGraph",
    description:
      "Red social modelada como grafo en Neo4j AuraDB: CRUD de nodos y relaciones, consultas Cypher y algoritmos de análisis (influence score, detección de comunidades).",
    technologies: ["Neo4j", "Node.js", "Express", "React", "Tailwind"],
    github: "https://github.com/erickguerra2/Proyecto2_DB",
    video: "https://www.youtube.com/watch?v=4gMY9j_q3IA",
  },
  {
    title: "Sistema de Notas y Estudiantes",
    description:
      "Gestión académica para un colegio con CRUD de estudiantes y calificaciones y un dashboard interactivo. Proyecto grupal: CRUD y visualización de datos.",
    technologies: ["Laravel", "Vue.js", "Vite", "PostgreSQL"],
    github: "https://github.com/erickguerra2/sistema-cc-sagrada-familia-2",
  },
  {
    title: "Nuestras Películas",
    description:
      "App para llevar el control de películas vistas en pareja, con sincronización en tiempo real entre dispositivos vía Firebase, filtros y estadísticas.",
    technologies: ["React", "Firebase", "Tailwind"],
    github: "https://github.com/erickguerra2/Control-pel-culas",
  },
];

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
  Frontend: ["JavaScript", "React", "Vue.js", "HTML", "CSS", "Tailwind"],
  Backend: ["Node.js", "Express", "Laravel", "Python", "Java", "Rust"],
  Datos: ["PostgreSQL", "Neo4j", "Firebase"],
  Herramientas: ["Git", "Docker", "Vite"],
};

export const about = [
  "Tengo 22 años. Nací en Chiquimula y desde los cinco años vivo en Ciudad de Guatemala, donde descubrí mi interés por la tecnología. Me apasiona entender cómo funcionan las cosas, sobre todo en el mundo digital, y disfruto aprender lenguajes y herramientas para resolver problemas de forma eficiente y creativa.",
  "Más allá de lo académico, me apasiona el espacio y sus misterios. Mi meta es conectar la computación con la exploración del universo.",
  "También disfruto el ciclismo, la naturaleza, el fútbol, las series y películas, y mantenerme al tanto de la actualidad.",
];

/** Ciudades para los arcos del globo (lat, lng). */
export const cities = {
  origin: { name: "Ciudad de Guatemala", lat: 14.6349, lng: -90.5069 },
  targets: [
    { name: "Houston", lat: 29.7604, lng: -95.3698 },
    { name: "Washington D.C.", lat: 38.9072, lng: -77.0369 },
    { name: "Cabo Cañaveral", lat: 28.3922, lng: -80.6077 },
    { name: "Madrid", lat: 40.4168, lng: -3.7038 },
    { name: "Tokio", lat: 35.6762, lng: 139.6503 },
    { name: "São Paulo", lat: -23.5505, lng: -46.6333 },
  ],
};
