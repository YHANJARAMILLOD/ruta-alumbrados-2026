import type { Metadata, Viewport } from "next";
import { Baloo_2, Nunito_Sans } from "next/font/google";
import "./globals.css";

const baloo = Baloo_2({ variable: "--font-baloo", subsets: ["latin"], weight: ["600", "800"] });
const nunito = Nunito_Sans({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Ruta de Alumbrados 2026 · Valle de Aburrá",
  description:
    "Mapa 3D de los alumbrados navideños 2026 de Medellín y el valle: qué tan cerca quedan del Metro y una ruta de la noche que cierra en un mirador. Sin IA.",
};

export const viewport: Viewport = { themeColor: "#1b0f26", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${baloo.variable} ${nunito.variable} antialiased`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
