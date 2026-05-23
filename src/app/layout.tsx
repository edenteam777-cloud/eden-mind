import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eden Mind — Gestão para Psicólogos",
  description: "Sistema completo de gestão para psicólogos autônomos e clínicas de saúde mental.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
