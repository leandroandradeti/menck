import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { getStoreProfile } from "../services/settings.service";

export function generateMetadata(): Metadata {
  const store = getStoreProfile();
  return { title: store.name, description: store.description };
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const store = getStoreProfile();
  return (
    <html lang={store.locale}>
      <body>
        <Script src="/theme.js" strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  );
}
