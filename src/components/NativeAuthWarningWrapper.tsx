"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, Smartphone, Mail, ArrowRight } from "lucide-react";

export default function NativeAuthWarningWrapper({ children }: { children: React.ReactNode }) {
  const [isNative, setIsNative] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Reliable Native Detection using our custom User-Agent signature
    if (typeof window !== "undefined" && navigator.userAgent.includes("FitnessFreaksApp")) {
      setIsNative(true);
    } else if (typeof window !== "undefined" && (window as any).Capacitor?.isNative) {
      setIsNative(true);
    }
  }, []);

  // Prevent hydration mismatch by returning null until mounted
  if (!mounted) return null;

  // If not native, or user has dismissed the warning, show the normal sign-in page
  if (!isNative || isDismissed) {
    return <>{children}</>;
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-[#FFFDF5] bg-grid animate-fade-in">
      <div className="max-w-md w-full neo-card p-6 md:p-8 text-center space-y-6">
        
        {/* Animated Icon Header */}
        <div className="relative mx-auto w-24 h-24">
          <div className="absolute inset-0 border-4 border-black bg-[#FFD93D] rounded-full animate-ping opacity-20" />
          <div className="relative w-full h-full border-4 border-black bg-[#FFD93D] rounded-full flex items-center justify-center"
            style={{ boxShadow: "4px 4px 0px 0px #000" }}>
            <AlertTriangle className="w-10 h-10 stroke-black fill-[#FF6B6B] animate-pulse" />
          </div>
          <div className="absolute -bottom-2 -right-2 border-4 border-black bg-white w-10 h-10 rounded-full flex items-center justify-center"
             style={{ boxShadow: "2px 2px 0px 0px #000" }}>
            <Smartphone className="w-5 h-5 stroke-black" />
          </div>
        </div>

        {/* Text Content */}
        <div className="space-y-3">
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight">
            Native App Detected
          </h1>
          
          <div className="border-l-4 border-black pl-3 text-left space-y-2">
            <p className="text-sm font-bold text-black/70">
              Google & Apple <span className="text-[#FF6B6B] font-black underline">block</span> sign-ins from inside embedded native apps for security reasons.
            </p>
            <p className="text-sm font-black uppercase tracking-wide flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#C4B5FD]" />
              Please use Email & Password
            </p>
          </div>
          
          <p className="text-[10px] font-black uppercase tracking-widest text-black/40 mt-4">
            (Do not click &quot;Continue with Google/Apple&quot;)
          </p>
        </div>

        {/* Action Button */}
        <button 
          onClick={() => setIsDismissed(true)}
          className="neo-btn neo-btn-primary w-full py-4 text-base group"
        >
          I Understand 
          <ArrowRight className="w-5 h-5 inline ml-2 group-hover:translate-x-1 transition-transform" />
        </button>

      </div>
    </div>
  );
}
