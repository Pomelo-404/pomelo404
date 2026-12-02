export type Project = {
  slug: string;
  name: string;
  category: string;
  copy: string;
  detail?: string;
  tone: "coral" | "blue" | "lime" | "forma";
  mark?: string;
  href?: string;
  cover?: string;
  coverAlt?: string;
  image?: string;
  imageAlt?: string;
  services?: string[];
  featured?: boolean;
};

export const projects: Project[] = [
  {
    slug: "forma-libre",
    name: "Forma Libre",
    category: "Plataforma digital · 2026",
    copy: "Biblioteca abierta de arquitectura para explorar, compartir y adquirir planos editables.",
    detail: "Biblioteca abierta de arquitectura con catálogo, comunidad, cuentas y compra de archivos editables.",
    tone: "forma",
    href: "https://formalibre.mx",
    cover: "/projects/forma-libre/cover.webp",
    coverAlt:
      "Página de inicio de Forma Libre, biblioteca digital de arquitectura",
    services: ["Estrategia", "Identidad", "UX/UI", "Desarrollo", "E-commerce"],
    featured: true,
  },
  {
    slug: "vision-planet",
    name: "Vision Planet",
    category: "Plataforma · 2026",
    copy: "Catálogo de lentes con atención por WhatsApp.",
    href: "https://vision-planet-pink.vercel.app/",
    services: ["Catálogo digital", "Atención por WhatsApp"],
    tone: "blue",
    mark: "✦",
    // Captura real del sitio: reemplaza este archivo para renovar la portada.
    image: "/projects/vision-planet-capture.jpg",
    imageAlt: "Captura del catálogo de Vision Planet con modelos de lentes y atención por WhatsApp",
  },
  {
    slug: "Charrería",
    name: "Charrería",
    category: "Base de datos museográfica · 2026",
    copy: "Archivo digital de piezas históricas.",
    tone: "lime",
    mark: "n/",
    image: "/projects/charreria.png",
    imageAlt: "Vista previa del archivo de Charrería",
  },
];
