import './globals.css';

export const metadata = {
  title: 'Renderflow — Ambient Gradient Studio',
  description:
    'A world of moving colour. Black is the canvas. White is the canvas. Colour is the movement.',
  authors: [{ name: 'Sahil Mogal', url: 'https://sahilmogal.vercel.app/' }],
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
