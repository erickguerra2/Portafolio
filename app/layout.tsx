import type { Metadata, Viewport } from "next";
import { Jost } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  title: "Erick Guerra — Un viaje por el código y el espacio",
  description:
    "Portafolio de Erick Guerra, estudiante de Ingeniería en Ciencias de la Computación y TI en la Universidad del Valle de Guatemala.",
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
