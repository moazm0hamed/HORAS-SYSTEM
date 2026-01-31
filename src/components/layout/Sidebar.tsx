"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { navItems } from "@/config/nav";

export function Sidebar({ className }: { className?: string }) {
  return (
    <div className={cn("hidden lg:block border-l bg-muted/20 h-full", className)}>
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-14 items-center border-b px-6 lg:h-[60px]">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="">HORAS FACTORY</span>
          </Link>
        </div>
        <div className="flex-1 overflow-auto py-2">
           <nav className="grid items-start px-4 text-sm font-medium">
             <NavList />
           </nav>
        </div>
      </div>
    </div>
  );
}

export function NavList({ onClick }: { onClick?: () => void }) {
  const pathname = usePathname() || "/"; 

  return (
    <div className="grid gap-1">
      {navItems.map((item, index) => {
        const Icon = item.icon;
        const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
        return (
          <Link
            key={index}
            href={item.href}
            onClick={onClick}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary",
              isActive ? "bg-muted text-primary" : "text-muted-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {item.title}
          </Link>
        );
      })}
    </div>
  );
}
