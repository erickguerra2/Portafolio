import { Button, Badge, Card } from "react-bootstrap";

const projects = [
    {
        title: "Sistema de Notas y Estudiantes",
        description: "Sistema completo de gestión académica para un colegio, con CRUD de estudiantes y calificaciones y un dashboard interactivo. Proyecto grupal donde colaboré en el desarrollo de funcionalidades CRUD y el dashboard de visualización de datos.",
        technologies: ["Laravel", "Vue.js", "Vite", "PostgreSQL"],
        github: "https://github.com/erickguerra2/sistema-cc-sagrada-familia-2",
        demo: null,
    },
    {
        title: "SocialGraph",
        description: "Red social modelada como grafo en Neo4j AuraDB, con CRUD de nodos y relaciones, 6 consultas Cypher predefinidas y algoritmos de análisis (influence score, detección de comunidades). Proyecto grupal para el curso de Bases de Datos.",
        technologies: ["Neo4j", "Node.js", "Express", "React", "TailwindCSS"],
        github: "https://github.com/erickguerra2/Proyecto2_DB",
        demo: "https://www.youtube.com/embed/4gMY9j_q3IA",
    },
    {
        title: "SpaceTravel",
        description: "Simulación de un sistema planetario renderizada completamente con un software renderer propio en CPU, sin usar la GPU: sol, planetas con órbitas y rotación, nave que sigue a la cámara, sistema de warp y skybox cúbico.",
        technologies: ["Rust", "Computación Gráfica"],
        github: "https://github.com/erickguerra2/SpaceTravel",
        demo: "https://www.youtube.com/embed/Q3tDOHBYDII",
    },
    {
        title: "Nuestras Películas",
        description: "App para llevar el control de las películas vistas en pareja, con sincronización en tiempo real entre dispositivos vía Firebase: agregar, filtrar, marcar como vista y estadísticas rápidas.",
        technologies: ["React", "Firebase", "Tailwind"],
        github: "https://github.com/erickguerra2/Control-pel-culas",
        demo: "https://nuestras-peliculas.vercel.app/",
    },
    {
        title: "Lab 3 - HTML interactivo: historia no lineal",
        description: "Creación de una historia interactiva utilizando únicamente HTML y enlaces para navegar entre rutas.",
        technologies: ["HTML5", "Navegación", "Enlaces relativos"],
        github: "https://github.com/erickguerra2/lab3",
        demo: "https://23208.dernait.com/lab3/",
    },
    {
        title: "Lab 4 - Imagen con solo HTML y CSS",
        description: "Diseño de una imagen compleja sin usar imágenes externas, sólo código HTML y estilos CSS.",
        technologies: ["HTML", "CSS Puro", "Flexbox", "Selectores"],
        github: "https://github.com/erickguerra2/lab4-css",
        demo: "https://23208.dernait.com/lab4-css/",
    },
    {
        title: "Lab 5 - Chat simple con JavaScript",
        description: "Chat funcional sin librerías usando fetch para comunicarse con una API REST externa.",
        technologies: ["JavaScript", "Fetch API", "DOM", "Eventos"],
        github: "https://github.com/erickguerra2/lab5-js",
        demo: null,
    },
    {
        title: "Lab 6 - Juego de memoria en React",
        description: "Desarrollo de un juego de memoria en React usando hooks y componentes funcionales.",
        technologies: ["React", "JSX", "Hooks", "Estados"],
        github: "https://github.com/erickguerra2/lab6-react",
        demo: "https://23208.dernait.com/lab6-react/",
    },
    {
        title: "Calculadora con React",
        description: "Calculadora interactiva con operaciones básicas, desarrollada con React y pruebas.",
        technologies: ["React + Vite", "JavaScript", "CSS", "ESLint", "Vitest"],
        github: "https://github.com/erickguerra2/Calculadora",
        demo: "https://23208.dernait.com/Calculadora/",
    },
];



    export default function Projects() {
    return (
        <section id="proyectos" className="py-5">
        <div className="container">
            <h2 className="text-center mb-4">Proyectos Destacados</h2>

            <div className="row g-4">
            {projects.map((project, index) => (
                <div key={index} className="col-md-6 col-lg-4">
                <Card className="h-100 shadow-sm">
                    <Card.Body className="d-flex flex-column">
                    <Card.Title>{project.title}</Card.Title>
                    <Card.Text>{project.description}</Card.Text>

                    <div className="mb-3">
                        {project.technologies.map((tech) => (
                        <Badge bg="outline-primary" text="primary" key={tech} className="me-1">
                            {tech}
                        </Badge>
                        ))}
                    </div>

                    {project.demo && (
                        <div className="ratio ratio-16x9 mb-3">
                        <iframe
                            src={project.demo}
                            title={`Preview de ${project.title}`}
                            allowFullScreen
                            loading="lazy"
                            style={{ border: "1px solid #ccc", borderRadius: "8px" }}
                        />
                        </div>
                    )}

                    <div className="mt-auto d-flex gap-2">
                        <Button
                        variant="outline-primary"
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        >
                        Código
                        </Button>
                        {project.demo && (
                        <Button
                            variant="primary"
                            href={project.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Ir al sitio
                        </Button>
                        )}
                    </div>
                    </Card.Body>
                </Card>
                </div>
            ))}
            </div>
        </div>
        </section>
    );
}