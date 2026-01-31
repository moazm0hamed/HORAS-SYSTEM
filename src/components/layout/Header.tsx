"use client";

import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { NavList } from "./Sidebar";

export function Header() {
  return (
    <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:hidden">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 lg:hidden">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="flex flex-col">
           <div className="flex items-center gap-2 font-semibold mb-6 text-lg">
              <span>HORAS FACTORY</span>
           </div>
           <nav className="grid gap-2 text-lg font-medium">
            <NavList />
           </nav>
        </SheetContent>
      </Sheet>
      <h1 className="font-semibold text-lg">لوحة التحكم</h1>
    </header>
  );
}
