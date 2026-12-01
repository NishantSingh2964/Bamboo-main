import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
const geistSans=Geist({variable:"--font-geist-sans",subsets:["latin"]});
const geistMono=Geist_Mono({variable:"--font-geist-mono",subsets:["latin"]});
export const metadata: Metadata = {
  title: { default: "VANA Admin", template: "%s · VANA Admin" },
  description: "VANA Homeware administration",
  icons: {
    icon: [{ url: "/logo2.png", type: "image/png" }],
    shortcut: "/logo2.png",
    apple: "/logo2.png",
  },
};
export default function RootLayout({children}:LayoutProps<"/">){return <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}><body className="min-h-full"><ClerkProvider>{children}</ClerkProvider></body></html>}

