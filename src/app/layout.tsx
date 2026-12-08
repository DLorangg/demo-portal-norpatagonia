import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import { DemoNavbar } from "@/components/DemoNavbar";
import { PortalProvider } from "@/lib/store";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Portal PAS — Directorio Oficial de Productores Asesores de Seguros",
  description:
    "Directorio embebible y autogestionable de Productores Asesores de Seguros matriculados (SSN) para APAS Norpatagonia y asociaciones de Argentina.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${plusJakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <PortalProvider>
          <DemoNavbar />
          <div className="flex-1 flex flex-col">{children}</div>
        </PortalProvider>
      </body>
    </html>
  );
}
