import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import PageTransition from "@/components/PageTransition/PageTransition";
import LoadingBar from "@/components/LoadingBar/LoadingBar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "PnV Menu",
  description: "PnV Menu",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/img/logo.png" />
      </head>
      <body className="bg-white text-gray-900 font-sans">
        <LoadingBar />
        <PageTransition>
          {children}
        </PageTransition>
      </body>
    </html>
  );
}
