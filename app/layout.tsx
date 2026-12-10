import type { Metadata, Viewport } from "next";
import { Jost } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

const description =
  "Portafolio de Erick Guerra, estudiante de Ingeniería en Ciencias de la Computación y TI en la Universidad del Valle de Guatemala: un viaje en 3D desde Guatemala hasta exoplanetas ficticios.";

export const metadata: Metadata = {
  metadataBase: new URL("https://erick-guerra.netlify.app"),
  title: "Erick Guerra — Un viaje por el código y el espacio",
  description,
  authors: [{ name: "Erick Guerra", url: "https://github.com/erickguerra2" }],
  keywords: ["Erick Guerra", "portafolio", "desarrollador", "UVG", "Guatemala", "three.js", "React"],
  openGraph: {
    type: "website",
    locale: "es_GT",
    url: "/",
    siteName: "Erick Guerra",
    title: "Erick Guerra — Un viaje por el código y el espacio",
    description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#05070d",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${jost.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
