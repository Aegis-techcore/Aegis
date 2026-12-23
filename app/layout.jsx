import './globals.css';
import CookieBanner from './components/CookieBanner';
import MotionDirector from './components/MotionDirector';

export const metadata = {
  icons: { icon: '/aegis-mark-v2.svg' },
  title: 'Aegis by Cedrus KB | Secure by Design',
  description: 'Aegis drivs av Cedrus kommanditbolag, ett svenskt företag inom mjukvaruutveckling, AI, IT-konsulttjänster och cybersäkerhet.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="sv" data-theme="aegis">
      <body>
        {children}
        <MotionDirector />
        <CookieBanner />
      </body>
    </html>
  );
}
