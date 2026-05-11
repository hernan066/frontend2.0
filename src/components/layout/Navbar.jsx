import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Menu, Search } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { NotificationCenter } from "./NotificationCenter";

export const Navbar = ({ onMenuClick }) => {
  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center gap-4 bg-zinc-950/80 border-b border-zinc-800 px-6 backdrop-blur supports-[backdrop-filter]:bg-zinc-950/60">
      <div className="flex items-center gap-2 md:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-zinc-400 hover:text-primary"
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle Menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="p-0 border-zinc-800 bg-zinc-950 w-64"
          >
            <Sidebar isCollapsed={false} />
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex flex-1 items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
        <form className="ml-auto flex-1 sm:flex-initial">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
            <Input
              type="search"
              placeholder="Buscar..."
              className="pl-8 sm:w-[300px] md:w-[200px] lg:w-[300px] bg-zinc-900 border-zinc-800 focus:border-primary text-zinc-100 placeholder:text-zinc-500"
            />
          </div>
        </form>
        <NotificationCenter />
      </div>
    </header>
  );
};
