import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Max-IA — Generador IA de bots de Discord',
  description:
    'Crea bots de Discord completos con IA: nombre, logo, descripción, funciones y código real listo para ejecutar. Exporta el proyecto y despliega en Vercel.',
  keywords: ['discord bot', 'generador', 'ia', 'vercel', 'max-ia', 'discord.js'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
