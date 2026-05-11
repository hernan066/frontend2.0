import React, { useState } from "react";
import { useSelector } from "react-redux";
import {
  Search,
  Bell,
  Settings,
  Monitor,
  User,
  Menu,
  X,
  ShoppingBag,
  Package,
  BarChart3,
  ClipboardList,
  LogOut,
  LayoutDashboard,
  History,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const TPVNavbar = ({ searchTerm, setSearchTerm, onSearchEnter }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Derive user info for display
  const displayName = user
    ? `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
      user.username ||
      "Vendedor"
    : "Vendedor";

  const userInitials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const menuItems = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Ventas", path: "/pos", icon: ShoppingBag },
    { label: "Inventario", path: "/inventory", icon: Package },
    { label: "Reportes", path: "/reports", icon: BarChart3 },
    { label: "Turnos / Caja", path: "/pos/cash-close", icon: ClipboardList },
    {
      label: "Historial de Cajas",
      path: "/ventas/historial-cajas",
      icon: History,
    },
    { label: "Configuración", path: "/settings", icon: Settings },
  ];

  return (
    <>
      <div className="h-16 bg-[#0a0a0a] border-b border-zinc-900 flex items-center justify-between px-6 select-none z-50">
        {/* Left: Branding */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#dca100]/10 rounded-xl flex items-center justify-center border border-[#dca100]/20">
            <Monitor className="w-6 h-6 text-[#dca100]" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-white tracking-tight leading-none">
              TPV<span className="text-[#dca100]">PRO</span>
            </h1>
            <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">
              OurMarket OS
            </span>
          </div>
        </div>

        {/* Center: Search Bar (Expanded) */}
        <div className="flex-1 max-w-2xl mx-12">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-zinc-500 group-focus-within:text-[#dca100] transition-colors" />
            </div>
            <input
              type="text"
              className="block w-full pl-11 pr-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-[#dca100] focus:ring-1 focus:ring-[#dca100]/50 transition-all font-medium"
              placeholder="Buscar producto por nombre o código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && onSearchEnter) {
                  onSearchEnter(searchTerm);
                }
              }}
              autoFocus
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <span className="text-zinc-600 text-[10px] font-bold border border-zinc-700 rounded px-1.5 py-0.5">
                F1
              </span>
            </div>
          </div>
        </div>

        {/* Right: System Info & User */}
        <div className="flex items-center gap-6">
          {/* Terminal Info */}
          <div className="hidden xl:flex flex-col items-end text-right border-r border-zinc-800 pr-6">
            <span className="text-xs font-bold text-zinc-400">
              Terminal 01 - Turno Mañana
            </span>
            <span className="text-[11px] text-zinc-500 font-medium">
              Vendedor: <span className="text-zinc-300">{displayName}</span>
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-all relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0a0a0a]"></span>
            </button>
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="group flex items-center gap-3 pl-2 transition-all active:scale-95"
            >
              <div className="relative">
                <Avatar className="h-10 w-10 border-2 border-[#dca100]/20 bg-[#dca100]/10 transition-colors group-hover:border-[#dca100]">
                  <AvatarImage src={user?.imageUrl} />
                  <AvatarFallback className="bg-[#dca100]/10 text-[#dca100] font-bold">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center group-hover:bg-[#dca100] transition-colors">
                  <Menu className="w-3 h-3 text-zinc-400 group-hover:text-black" />
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Side Drawer Menu */}
      <div
        className={`fixed inset-0 z-[100] transition-all duration-300 ${
          isDrawerOpen ? "visible" : "invisible"
        }`}
      >
        {/* Overlay */}
        <div
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
            isDrawerOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setIsDrawerOpen(false)}
        />

        {/* Drawer Panel */}
        <div
          className={`absolute top-0 right-0 h-full w-80 bg-[#0a0a0a] border-l border-zinc-900 shadow-2xl transition-transform duration-300 ease-out flex flex-col ${
            isDrawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Drawer Header */}
          <div className="p-6 border-b border-zinc-900 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 border border-zinc-800">
                <AvatarImage src={user?.imageUrl} />
                <AvatarFallback className="bg-zinc-900 text-zinc-400 font-bold">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-white leading-none">
                  {displayName}
                </span>
                <span className="text-[10px] text-zinc-500 font-medium mt-1">
                  Nivel: Administrador
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsDrawerOpen(false)}
              className="p-2 hover:bg-zinc-900 rounded-lg text-zinc-500 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto py-4">
            <div className="px-4 mb-2">
              <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest pl-2">
                Navegación
              </span>
            </div>
            <nav className="space-y-1 px-2">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = item.icon;
                return (
                  <button
                    key={item.path}
                    onClick={() => {
                      navigate(item.path);
                      setIsDrawerOpen(false);
                    }}
                    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all group ${
                      isActive
                        ? "bg-[#dca100]/10 text-[#dca100]"
                        : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 transition-colors ${
                        isActive
                          ? "text-[#dca100]"
                          : "text-zinc-500 group-hover:text-zinc-300"
                      }`}
                    />
                    <span className="text-sm font-bold">{item.label}</span>
                    {isActive && (
                      <div className="ml-auto w-1.5 h-1.5 bg-[#dca100] rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-8 px-4 mb-2">
              <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest pl-2">
                Información
              </span>
            </div>
            <div className="px-4 space-y-4">
              <div className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800/50">
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">
                  Terminal Activa
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-300">
                    CAJA-CENTRAL-01
                  </span>
                  <span className="flex h-2 w-2 rounded-full bg-green-500" />
                </div>
              </div>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="p-4 border-t border-zinc-900">
            <button className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-red-500 hover:bg-red-500/10 transition-all font-bold text-sm">
              <LogOut className="w-5 h-5" />
              Cerrar Sesión
            </button>
            <p className="text-[9px] text-zinc-600 font-bold text-center mt-4 uppercase tracking-[0.2em]">
              OurMarket OS v2.0
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default TPVNavbar;
