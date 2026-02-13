import type { Metadata } from "next";
import Link from "next/link";

import "./globals.css";
import { AppProviders } from "@/src/components/providers";

export const metadata: Metadata = {
  title: "DeVoice",
  description: "Onchain invoicing on Base",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <AppProviders>
          <header className="border-b bg-white">
            <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
              <nav className="flex items-center gap-4 text-sm">
                <Link href="/" className="font-semibold">DeVoice</Link>
                <Link href="/profile">Profile</Link>
              </nav>
              <span className="text-xs text-slate-500">Base Mini App</span>
            </div>
          </header>
          <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
        </AppProviders>
      </body>
    </html>
  );
}
