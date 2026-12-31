import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'SelphyBooth', description: 'Crea, ajusta e imprime composiciones de fotos para Canon SELPHY desde tu navegador. Sin cuenta ni subida de imágenes.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}
