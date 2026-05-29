"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Dumbbell, Utensils, Scale, Users, Settings, Zap, BookOpen, FolderOpen, BarChart3, ChevronRight } from "lucide-react";
import { useState } from "react";

const primaryNav = [
  { name: "Dashboard", href: "/",          icon: LayoutDashboard },
  { name: "Train",     href: "/session",   icon: Dumbbell        },
  { name: "Nutrition", href: "/nutrition", icon: Utensils        },
  { name: "Body",      href: "/body",      icon: Scale           },
  { name: "More",      href: "#more",      icon: ChevronRight    },
];

const allNav = [
  { name: "Dashboard",  href: "/",           icon: LayoutDashboard, emoji: "⚡", group: "Overview"  },
  { name: "Train",      href: "/session",    icon: Dumbbell,        emoji: "🏋️", group: "Training"  },
  { name: "Exercises",  href: "/exercises",  icon: BookOpen,        emoji: "📋", group: "Training"  },
  { name: "Routines",   href: "/routines",   icon: FolderOpen,      emoji: "📂", group: "Training"  },
  { name: "Analytics",  href: "/analytics",  icon: BarChart3,       emoji: "📊", group: "Training"  },
  { name: "Nutrition",  href: "/nutrition",  icon: Utensils,        emoji: "🥗", group: "Health"    },
  { name: "Body",       href: "/body",       icon: Scale,           emoji: "⚖️", group: "Health"    },
  { name: "Community",  href: "/community",  icon: Users,           emoji: "🔥", group: "Social"    },
  { name: "Settings",   href: "/settings",   icon: Settings,        emoji: "⚙️", group: "Settings"  },
];

export default function Navbar() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <>
      {/* ── Mobile Top Header ──────────────────────────────── */}
      <header className="md:hidden sticky top-0 z-40 bg-[#FFFDF5] border-b-4 border-black px-4 py-3 flex items-center justify-between" style={{ boxShadow: "0 4px 0px 0px #000" }}>
        <Link href="/" className="flex items-center gap-2.5">
          <div className="bg-[#FF6B6B] border-4 border-black w-9 h-9 flex items-center justify-center" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
            <Zap className="w-4 h-4 fill-black stroke-black" />
          </div>
          <span className="font-black text-xl tracking-tight uppercase">PulseFit</span>
        </Link>
        <Link href="/settings" className="border-4 border-black w-10 h-10 flex items-center justify-center bg-white hover:bg-[#FFD93D] transition-colors" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
          <Settings className="w-4 h-4" />
        </Link>
      </header>

      {/* ── Desktop Sidebar ────────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-64 bg-[#FFFDF5] border-r-4 border-black h-screen sticky top-0 shrink-0 overflow-y-auto">
        <div className="p-5 border-b-4 border-black flex items-center gap-3">
          <div className="bg-[#FF6B6B] border-4 border-black w-12 h-12 flex items-center justify-center flex-shrink-0" style={{ boxShadow: "3px 3px 0px 0px #000" }}>
            <Zap className="w-6 h-6 fill-black stroke-black" />
          </div>
          <div>
            <span className="font-black text-2xl uppercase tracking-tight leading-none block">Pulse<span className="text-[#FF6B6B]">Fit</span></span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-black/40">Neo Tracker</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1">
          {["Overview", "Training", "Health", "Social", "Settings"].map(group => {
            const items = allNav.filter(n => n.group === group);
            return (
              <div key={group}>
                <div className="text-[9px] font-black text-black/30 px-2 py-2 uppercase tracking-widest">{group}</div>
                {items.map(item => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link key={item.name} href={item.href}
                      className={`flex items-center gap-3 px-3 py-2.5 font-bold text-sm uppercase tracking-wide transition-all duration-100 border-4 mb-0.5 ${isActive ? "bg-[#FFD93D] border-black text-black" : "border-transparent text-black hover:border-black hover:bg-white hover:shadow-[4px_4px_0px_0px_#000]"}`}
                      style={isActive ? { boxShadow: "4px 4px 0px 0px #000" } : {}}>
                      <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={isActive ? 2.5 : 2} />
                      <span>{item.name}</span>
                      {isActive && <span className="ml-auto text-base">{item.emoji}</span>}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="border-t-4 border-black relative overflow-hidden">
          <div className="bg-halftone opacity-10 absolute inset-0 pointer-events-none" />
          <div className="relative p-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-black/40 mb-1">Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-[#FF6B6B] border-2 border-black animate-pulse" />
              <span className="font-bold text-sm text-black">Active & Tracking</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Mobile Bottom Navigation ───────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDF5] border-t-4 border-black flex items-stretch" style={{ boxShadow: "0 -4px 0px 0px #000" }}>
        {primaryNav.map(item => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          const isMore = item.href === "#more";

          if (isMore) {
            return (
              <button key="more" onClick={() => setMoreOpen(o => !o)}
                className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-2 min-h-[52px] border-4 transition-all ${moreOpen ? "bg-[#FFD93D] border-black" : "border-transparent"}`}
                style={moreOpen ? { boxShadow: "3px 3px 0px 0px #000" } : {}}>
                <Icon className="w-5 h-5" strokeWidth={moreOpen ? 2.5 : 1.75} />
                <span className={`text-[9px] font-black uppercase tracking-wider ${moreOpen ? "text-black" : "text-black/50"}`}>More</span>
              </button>
            );
          }

          return (
            <Link key={item.name} href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-2 min-h-[52px] border-4 transition-all ${isActive ? "bg-[#FFD93D] border-black" : "border-transparent"}`}
              style={isActive ? { boxShadow: "3px 3px 0px 0px #000" } : {}}>
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 1.75} />
              <span className={`text-[9px] font-black uppercase tracking-wider ${isActive ? "text-black" : "text-black/50"}`}>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* ── More Drawer (mobile) ───────────────────────────── */}
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-30" onClick={() => setMoreOpen(false)}>
          <div className="absolute bottom-[60px] left-0 right-0 bg-[#FFFDF5] border-t-4 border-black animate-slideDown" style={{ boxShadow: "0 -4px 0px 0px #000" }} onClick={e => e.stopPropagation()}>
            <div className="p-4 grid grid-cols-3 gap-2">
              {allNav.filter(n => !primaryNav.some(p => p.href === n.href) && n.href !== "#more").map(item => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link key={item.name} href={item.href} onClick={() => setMoreOpen(false)}
                    className={`flex flex-col items-center gap-1.5 p-3 border-4 border-black font-black text-xs uppercase text-center ${isActive ? "bg-[#FFD93D]" : "bg-white hover:bg-[#FFFDF5]"}`}
                    style={{ boxShadow: "3px 3px 0px 0px #000" }}>
                    <Icon className="w-5 h-5" />
                    <span className="text-[9px] leading-tight">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
