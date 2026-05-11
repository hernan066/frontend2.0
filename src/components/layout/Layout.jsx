import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Layout = ({ children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex">
        <Sidebar isCollapsed={isSidebarCollapsed} />
      </div>

      <div className="flex flex-1 flex-col">
        {/* Toggle Button for Desktop - placed absolutely or part of navbar, let's put it in main area top left or control via navbar */}
        {/* Actually, let's pass a toggle function to Navbar if we want the hamburger there OR keep the logic here */}

        <Navbar
          onMenuClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
        <main className="flex-1 p-4 md:p-6 lg:p-8 bg-zinc-950/50">
          {/* Add a toggle button here for desktop if needed, or integrate into sidebar header */}
          {children}
        </main>
      </div>
    </div>
  );
};
