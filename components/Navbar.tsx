"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "./ThemeToggle";
import { LogOut, LayoutDashboard, UserPlus, LogIn, Menu, X } from "lucide-react";
import type { User } from "@supabase/supabase-js";

export function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Create client only in the browser to avoid SSR prerender failures
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => setUser(data.user));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-forest-200/60 dark:border-forest-900/60 bg-white/90 dark:bg-bark-950/90 backdrop-blur-md">
      <nav className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-lg text-forest-700 dark:text-forest-400 shrink-0"
        >
          <span className="text-2xl select-none" role="img" aria-label="Snake">
            🐍
          </span>
          <span className="hidden sm:inline">CatchSnake</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-3">
          <ThemeToggle />
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg
                  text-forest-700 dark:text-forest-300
                  hover:bg-forest-100 dark:hover:bg-forest-900/40
                  transition-colors"
              >
                <LayoutDashboard size={15} />
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg
                  text-red-600 dark:text-red-400
                  hover:bg-red-50 dark:hover:bg-red-900/20
                  transition-colors"
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg
                  text-forest-700 dark:text-forest-300
                  hover:bg-forest-100 dark:hover:bg-forest-900/40
                  transition-colors"
              >
                <LogIn size={15} />
                Login
              </Link>
              <Link
                href="/register"
                className="flex items-center gap-1.5 text-sm font-medium px-4 py-1.5 rounded-lg
                  bg-forest-600 hover:bg-forest-700 dark:bg-forest-700 dark:hover:bg-forest-600
                  text-white transition-colors"
              >
                <UserPlus size={15} />
                Register as Catcher
              </Link>
            </>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex sm:hidden items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="h-9 w-9 flex items-center justify-center rounded-lg
              text-forest-700 dark:text-forest-300
              hover:bg-forest-100 dark:hover:bg-forest-900/40 transition-colors"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="sm:hidden border-t border-forest-200/60 dark:border-forest-900/60 bg-white dark:bg-bark-950 px-4 py-3 flex flex-col gap-2">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium
                  text-forest-700 dark:text-forest-300
                  hover:bg-forest-100 dark:hover:bg-forest-900/40 transition-colors"
              >
                <LayoutDashboard size={16} />
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-left
                  text-red-600 dark:text-red-400
                  hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium
                  text-forest-700 dark:text-forest-300
                  hover:bg-forest-100 dark:hover:bg-forest-900/40 transition-colors"
              >
                <LogIn size={16} />
                Login
              </Link>
              <Link
                href="/register"
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium
                  bg-forest-600 hover:bg-forest-700 dark:bg-forest-700 dark:hover:bg-forest-600
                  text-white transition-colors"
              >
                <UserPlus size={16} />
                Register as Catcher
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
