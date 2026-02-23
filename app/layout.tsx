import type { Metadata } from "next";
import { Inter, Fira_Code, Roboto, Outfit, Poppins } from "next/font/google";
import { SessionProvider } from "@/components/providers/session-provider";
import "./globals.css";

import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

// Pre-define font loaders at module scope as required by Next.js
const fontInter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const fontRoboto = Roboto({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-sans' });
const fontOutfit = Outfit({ subsets: ['latin'], variable: '--font-sans' });
const fontPoppins = Poppins({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-sans' });
const fontFiraCode = Fira_Code({ subsets: ['latin'], variable: '--font-mono' });

const getFontClass = (fontName: string, type: 'sans' | 'mono') => {
  if (type === 'mono') {
    switch (fontName.toLowerCase()) {
      case 'fira code': return fontFiraCode.variable;
      default: return fontFiraCode.variable;
    }
  } else {
    switch (fontName.toLowerCase()) {
      case 'roboto': return fontRoboto.variable;
      case 'outfit': return fontOutfit.variable;
      case 'poppins': return fontPoppins.variable;
      case 'inter': default: return fontInter.variable;
    }
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  const sansVariable = getFontClass(siteConfig.typography.fontSans, 'sans');
  const monoVariable = getFontClass(siteConfig.typography.fontMono, 'mono');

  return (
    <html lang="en">
      <body
        className={`${sansVariable} ${monoVariable} antialiased`}
        style={{
          backgroundColor: siteConfig.theme.backgroundColor,
          color: siteConfig.theme.foregroundColor,
          '--primary': siteConfig.theme.primaryColor,
          '--radius': siteConfig.theme.radius,
        } as React.CSSProperties}
      >
        <SessionProvider>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
