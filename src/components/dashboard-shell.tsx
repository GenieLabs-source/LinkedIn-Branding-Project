"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import type { Profile } from "@/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Zap,
  Target,
  FileText,
  PenTool,
  BookOpen,
  BarChart3,
  CalendarDays,
  Settings,
  LogOut,
  Menu,
  X,
  Wrench,
  TrendingUp,
  ChevronRight,
} from "lucide-react";

const navigation = [
  { name: "Strategy", href: "/strategy", icon: Target },
  { name: "Calendar", href: "/calendar", icon: CalendarDays },
  { name: "Content", href: "/content", icon: FileText },
  { name: "Create", href: "/create", icon: PenTool },
  { name: "Growth", href: "/growth", icon: TrendingUp },
  { name: "Library", href: "/library", icon: BookOpen },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
];

const secondaryNav = [
  { name: "Free Tools", href: "/tools", icon: Wrench },
  { name: "Settings", href: "/settings", icon: Settings },
];

interface DashboardShellProps {
  user: User;
  profile: Profile | null;
  children: React.ReactNode;
}

export function DashboardShell({ user, profile, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const initials = profile?.full_name
    ? profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user.email?.[0]?.toUpperCase() ?? "U";

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2.5 px-5">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-lg shadow-md"
          style={{ background: "#8C57FF", boxShadow: "0 2px 8px rgba(140, 87, 255, 0.35)" }}
        >
          <Zap className="h-4.5 w-4.5 text-white" />
        </div>
        <span className="text-lg font-semibold tracking-tight" style={{ color: "#3A3541DE" }}>
          ContentEngine
        </span>
      </div>

      {/* Main navigation label */}
      <div className="px-5 pt-4 pb-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#3A354161" }}>
          Main
        </p>
      </div>

      {/* Primary nav */}
      <nav className="flex flex-col gap-0.5 px-3">
        {navigation.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all duration-150",
                isActive
                  ? "text-white shadow-md"
                  : "hover:bg-black/[0.04]"
              )}
              style={
                isActive
                  ? {
                      background: "linear-gradient(72.47deg, #8C57FF 22.16%, rgba(140, 87, 255, 0.7) 76.47%)",
                      boxShadow: "0 2px 6px 0 rgba(140, 87, 255, 0.48)",
                    }
                  : { color: "#3A3541AD" }
              }
            >
              <item.icon className="h-[18px] w-[18px]" />
              {item.name}
              {isActive && <ChevronRight className="ml-auto h-4 w-4 opacity-70" />}
            </Link>
          );
        })}
      </nav>

      {/* Secondary nav label */}
      <div className="px-5 pt-6 pb-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#3A354161" }}>
          Settings
        </p>
      </div>

      {/* Secondary nav */}
      <nav className="flex flex-col gap-0.5 px-3">
        {secondaryNav.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all duration-150",
                isActive
                  ? "text-white shadow-md"
                  : "hover:bg-black/[0.04]"
              )}
              style={
                isActive
                  ? {
                      background: "linear-gradient(72.47deg, #8C57FF 22.16%, rgba(140, 87, 255, 0.7) 76.47%)",
                      boxShadow: "0 2px 6px 0 rgba(140, 87, 255, 0.48)",
                    }
                  : { color: "#3A3541AD" }
              }
            >
              <item.icon className="h-[18px] w-[18px]" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Spacer */}
      <div className="flex-1" />

      {/* User */}
      <div className="p-3" style={{ borderTop: "1px solid rgba(58, 53, 65, 0.08)" }}>
        <DropdownMenu>
          <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-black/[0.04] outline-none">
            <Avatar className="h-9 w-9">
              <AvatarImage src={profile?.linkedin_avatar_url ?? undefined} />
              <AvatarFallback
                className="text-xs font-semibold text-white"
                style={{ background: "rgba(140, 87, 255, 0.7)" }}
              >
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium leading-none" style={{ color: "#3A3541DE" }}>
                {profile?.full_name ?? "User"}
              </p>
              <p className="mt-1 text-xs truncate max-w-[140px]" style={{ color: "#3A354180" }}>
                {user.email}
              </p>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem
              onClick={() => {
                setSidebarOpen(false);
                router.push("/settings");
              }}
            >
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#F4F5FA" }}>
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - mobile */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[260px] bg-white transform transition-transform duration-200 ease-out lg:hidden",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
        style={{ borderRight: "1px solid rgba(58, 53, 65, 0.08)" }}
      >
        <div className="absolute right-2 top-4">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            style={{ color: "#3A3541AD" }}
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <SidebarContent />
      </div>

      {/* Sidebar - desktop */}
      <div
        className="hidden w-[260px] flex-shrink-0 bg-white lg:block"
        style={{ borderRight: "1px solid rgba(58, 53, 65, 0.08)" }}
      >
        <SidebarContent />
      </div>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar (mobile) */}
        <div
          className="flex h-14 items-center gap-4 bg-white px-4 lg:hidden"
          style={{ borderBottom: "1px solid rgba(58, 53, 65, 0.08)" }}
        >
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            style={{ color: "#3A3541AD" }}
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2">
            <div
              className="flex h-7 w-7 items-center justify-center rounded-md"
              style={{ background: "#8C57FF" }}
            >
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-semibold" style={{ color: "#3A3541DE" }}>ContentEngine</span>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto" style={{ background: "#F4F5FA" }}>
          <div className="mx-auto max-w-7xl p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
