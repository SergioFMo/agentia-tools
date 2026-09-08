import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/lib/i18n";
import CookieBanner from "@/components/cookie-banner";
import GoogleAnalytics from "@/components/google-analytics";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://tools.agentia.click'),
  title: {
    default: "Agentia Tools - Directorio Inteligente de Herramientas de IA",
    template: "%s | Agentia Tools",
  },
  description:
    "Descubre las mejores herramientas de inteligencia artificial para tu negocio. Nuestro recomendador inteligente te ayuda a encontrar la herramienta perfecta según tus necesidades.",
  keywords: [
    "herramientas IA",
    "directorio IA",
    "inteligencia artificial",
    "recomendador IA",
    "AI tools",
    "chatgpt",
    "productividad",
  ],
  authors: [{ name: "Agentia Tools" }],
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    url: 'https://tools.agentia.click',
    siteName: 'Agentia Tools',
    title: 'Agentia Tools - Directorio Inteligente de Herramientas de IA',
    description:
      'Descubre las mejores herramientas de inteligencia artificial para tu negocio.',
    images: [{ url: '/og-image-real.png', width: 1200, height: 630, alt: 'Agentia Tools' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Agentia Tools - Directorio Inteligente de Herramientas de IA',
    description:
      'Descubre las mejores herramientas de inteligencia artificial para tu negocio.',
    images: [{ url: '/og-image-real.png', width: 1200, height: 630, alt: 'Agentia Tools - Directorio de Herramientas de IA' }],
  },
  robots: {
    index: true,
    follow: true,
  },
  other: {
    'impact-site-verification': '1b8028ff-1626-4f0a-b3b2-06cfe4036f05',
    'google-site-verification': 'FkpO_jPVtvETUREXQuQ__iLEbXV8t1fg34ICfYst6Ho',
  },
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full">
      <body className={`${inter.variable} font-sans antialiased h-full flex flex-col`}>
        <TooltipProvider>
          <LanguageProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <CookieBanner />
            <Analytics />
            <GoogleAnalytics />
          </LanguageProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}