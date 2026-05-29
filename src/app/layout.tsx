import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "PulseFit — Neo Fitness Tracker",
  description: "Track workouts, log meals & macros, monitor weight trends, and stay motivated with PulseFit.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700;900&display=block"
          rel="stylesheet"
        />
      </head>
      <body
        className="bg-[#FFFDF5] text-black antialiased min-h-screen flex flex-col md:flex-row"
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
      >
        <Navbar />
        <main className="flex-1 pb-24 md:pb-0 overflow-x-hidden">
          {children}
        </main>
      </body>
    </html>
  );
}
