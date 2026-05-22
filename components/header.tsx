"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "./ui/button";
import { fetchSports } from "@/lib/api";
import { useEffect, useState } from "react";
import type { Sport } from "@/types";

export function Header() {
  const pathname = usePathname();
  const [sports, setSports] = useState<Sport[]>([]);

  useEffect(() => {
    fetchSports().then(setSports);
  }, []);

  const popularSports = sports.filter((s) => s.isPopular).slice(0, 5);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-2xl font-bold">
            BetMax
          </Link>
          <nav className="hidden md:flex items-center gap-4">
            <Link
              href="/"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                pathname === "/" ? "text-primary" : "text-muted-foreground"
              }`}
            >
              Home
            </Link>
            {popularSports.map((sport) => (
              <Link
                key={sport.id}
                href={`/sports/${sport.slug}`}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  pathname.startsWith(`/sports/${sport.slug}`)
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {sport.name}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:block">
            <input
              type="search"
              placeholder="Search events..."
              className="h-9 w-64 rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

