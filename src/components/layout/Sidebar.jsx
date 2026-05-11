import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, Settings, MonitorPlay } from "lucide-react";

import { menuList_dr } from "@/data/menuList";
import { UserButton } from "@clerk/clerk-react";
import { useGetActiveSessionQuery } from "@/api/apiCashierSession";

const SidebarItem = ({ item, isCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const Icon = item.icon;

  // Auto-open if a child is active
  useEffect(() => {
    if (item.subRoutes) {
      const isChildActive = item.subRoutes.some(
        (sub) => sub.url === location.pathname,
      );
      if (isChildActive) setIsOpen(true);
    }
  }, [location.pathname, item.subRoutes]);

  if (item.subRoutes && item.subRoutes.length > 0) {
    const isChildActive = item.subRoutes.some(
      (sub) => sub.url === location.pathname,
    );

    return (
      <Collapsible open={isOpen} onOpenChange={setIsOpen} className="w-full">
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className={cn(
              "w-full hover:bg-zinc-800 hover:text-primary mb-1",
              isCollapsed
                ? "justify-center px-0 h-10 w-10 mx-auto"
                : "justify-between px-4",
              (isOpen || isChildActive) && "text-primary",
            )}
          >
            <div className="flex items-center">
              <Icon className={cn("h-4 w-4", !isCollapsed && "mr-3")} />
              {!isCollapsed && <span className="text-sm">{item.name}</span>}
            </div>
            {!isCollapsed && (
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform duration-200",
                  isOpen ? "rotate-180" : "",
                )}
              />
            )}
          </Button>
        </CollapsibleTrigger>

        <CollapsibleContent className="space-y-1 overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
          {item.subRoutes.map((sub, index) => {
            const isActive = location.pathname === sub.url;
            return (
              <Button
                key={index}
                variant="ghost"
                size="sm"
                onClick={() => navigate(sub.url)}
                className={cn(
                  "w-full text-zinc-400 hover:text-primary hover:bg-zinc-800/50",
                  isActive && "bg-zinc-800/50 text-primary font-medium",
                  isCollapsed
                    ? "justify-center px-0 h-8 w-8 mx-auto my-1"
                    : "justify-start pl-11",
                )}
              >
                {!isCollapsed ? (
                  sub.name
                ) : (
                  <div
                    className={cn(
                      "h-1.5 w-1.5 rounded-full transition-colors",
                      isActive
                        ? "bg-primary"
                        : "bg-zinc-600 group-hover:bg-primary",
                    )}
                  />
                )}
              </Button>
            );
          })}
        </CollapsibleContent>
      </Collapsible>
    );
  }

  const isActive = location.pathname === item.url;

  return (
    <Button
      variant="ghost"
      onClick={() => item.url && navigate(item.url)}
      className={cn(
        "w-full hover:bg-zinc-800 hover:text-primary mb-1",
        isActive && "bg-zinc-800 text-primary",
        isCollapsed
          ? "justify-center px-0 h-10 w-10 mx-auto"
          : "justify-start px-4",
      )}
    >
      <Icon className={cn("h-4 w-4", !isCollapsed && "mr-3")} />
      {!isCollapsed && <span className="text-sm">{item.name}</span>}
    </Button>
  );
};

export const Sidebar = ({ isCollapsed = false }) => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  // Derive display values safely
  const displayName = user
    ? `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
      user.username ||
      "Usuario"
    : "Usuario";

  const displayRole = user?.role || "Administrador"; // Adjust based on your actual user object structure
  const userInitials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const { data: sessionData } = useGetActiveSessionQuery();
  const isSessionOpen = sessionData?.isOpen;

  return (
    <div
      className={cn(
        "relative flex flex-col h-screen border-r border-zinc-800 bg-zinc-950 transition-all duration-300",
        isCollapsed ? "w-[70px]" : "w-64",
      )}
    >
      {/* Header */}
      <div
        className={cn(
          "flex items-center h-20 border-b border-zinc-800/50",
          isCollapsed ? "justify-center" : "px-6",
        )}
      >
        <div className="flex items-center gap-3 w-full justify-center lg:justify-start">
          <div className="flex-shrink-0 flex items-center justify-center">
            <img
              src="/icono.png"
              alt="Logo"
              className={cn(
                "transition-all duration-300 object-contain",
                isCollapsed ? "h-8 w-8" : "h-8 w-8",
              )}
            />
          </div>

          {!isCollapsed && (
            <div className="flex flex-col animate-in fade-in duration-300 overflow-hidden">
              <h1 className="text-base font-bold text-white tracking-wide leading-none whitespace-nowrap">
                OurMarket
              </h1>
              <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider mt-1 truncate">
                SOFTWARE 2.0
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Menu List */}
      <ScrollArea className="flex-1 py-6 px-3">
        <div className="space-y-1">
          {menuList_dr.map((item, index) => (
            <SidebarItem key={index} item={item} isCollapsed={isCollapsed} />
          ))}
        </div>
      </ScrollArea>

      {/* User Footer */}
      <div className="border-t border-zinc-800/50 p-4 bg-zinc-950/50 space-y-2">
        {/* TPV Acces Button */}
        <Button
          variant="outline"
          className={cn(
            "w-full border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-[#dca100] hover:text-black hover:border-[#dca100] transition-colors relative h-11",
            isCollapsed ? "w-10 p-0 justify-center" : "justify-center",
            isSessionOpen &&
              "border-[#dca100] bg-[#dca100]/10 text-[#dca100] shadow-[0_0_15px_rgba(220,161,0,0.2)] animate-pulse",
          )}
          onClick={() => navigate("/pos")}
        >
          {isSessionOpen && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#dca100] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#dca100]"></span>
            </span>
          )}
          <MonitorPlay className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
          {!isCollapsed && (
            <span className="font-bold tracking-tight">
              {isSessionOpen ? "TPV EN CURSO" : "IR AL TPV"}
            </span>
          )}
        </Button>

        <div
          className={cn(
            "flex items-center",
            isCollapsed ? "justify-center flex-col gap-4" : "justify-between",
          )}
        >
          <div
            className={cn(
              "flex items-center gap-3",
              isCollapsed && "justify-center",
            )}
          >
            <UserButton />

            {!isCollapsed && (
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-semibold text-zinc-100 truncate cursor-default">
                  {displayName}
                </span>
                <span className="text-xs text-zinc-500 truncate cursor-default">
                  {displayRole}
                </span>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-zinc-400 hover:text-primary hover:bg-zinc-800 rounded-lg"
            >
              <Settings className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
