import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Control de Asistencia | Sistema QR",
  description: "Sistema de Control de Asistencia Estudiantil mediante códigos QR",
  keywords: ["asistencia", "QR", "estudiantes", "universidad", "control"],
  authors: [{ name: "Sistema de Asistencia" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${inter.variable} antialiased`}
        style={{ background: "#009DD5", color: "#000000" }}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
