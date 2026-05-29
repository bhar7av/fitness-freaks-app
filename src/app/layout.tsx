import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { ClerkProvider } from "@clerk/nextjs";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
});

export const metadata: Metadata = {
  title: "PulseFit — Neo Fitness Tracker",
  description: "Log-first fitness tracker with live sessions, AI workout planning, 1RM analytics, and progressive overload tracking.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${spaceGrotesk.variable} font-sans bg-[#FFFDF5] text-black`}>
          <div className="flex flex-col md:flex-row min-h-screen">
            <Navbar />
            <main className="flex-1 pb-20 md:pb-0 overflow-x-hidden">
              {children}
            </main>
          </div>
        </body>
      </html>
    </ClerkProvider>
  );
}
