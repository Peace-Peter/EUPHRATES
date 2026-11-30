import "./globals.css";
import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/format";

export const metadata: Metadata = {
  title: { default: `${SITE_NAME}: practical SAP training`, template: `%s · ${SITE_NAME}` },
  description: "Practical, step-by-step SAP S/4HANA courses for business users and super users.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
