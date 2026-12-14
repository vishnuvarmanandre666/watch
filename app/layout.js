import { Cormorant_Garamond, Manrope } from 'next/font/google';
import './globals.css';

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
});
const sans = Manrope({ subsets: ['latin'], variable: '--font-sans' });

export const metadata = {
  title: 'Calibre Noir — The Desert Chronograph',
  description: 'A scroll-driven concept film that takes a chronograph apart, layer by layer.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
