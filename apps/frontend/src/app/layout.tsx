import type { Metadata, Viewport } from "next";
import "./storehub.css";

export const metadata: Metadata = {
  title: "StoreHub — Choose a Shop: Search or Scan",
  description:
    "StoreHub — order from any shop: search or scan, pay at the counter or on credit. Twenty demo shops, offline-ready.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "StoreHub",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/icons/logo.svg",
    apple: "/icons/icon-192.png",
  },
};

// Emits <meta name="theme-color" content="#E86A17">.
export const viewport: Viewport = {
  themeColor: "#E86A17",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* apple-mobile-web-app-capable (Next also emits the modern
            mobile-web-app-capable equivalent via metadata.appleWebApp). */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        {/* Same typefaces the v79 demo used. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,900&family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
