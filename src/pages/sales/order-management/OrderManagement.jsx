import React, { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  ClipboardList,
  Calendar,
  XCircle,
  Plus,
  LayoutDashboard,
  Settings,
  MoreVertical,
  ChevronDown,
  Package,
  Truck,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";
import { useGetOrdersQuery } from "@/api/salesApi";
import { cn } from "@/lib/utils";

// Sub-components
import AdminPendientes from "./components/AdminPendientes";
import AdminPlanificacion from "./components/AdminPlanificacion";
import AdminCancelados from "./components/AdminCancelados";
import WarehousePreparacion from "./components/WarehousePreparacion";
import WarehouseCarga from "./components/WarehouseCarga";
import WarehouseCancelados from "./components/WarehouseCancelados";
import RepartoEntrega from "./components/RepartoEntrega";
import RepartoFinalizados from "./components/RepartoFinalizados";

const ROLES = [
  { id: "admin", label: "Administracion", icon: LayoutDashboard },
  { id: "deposito", label: "Deposito", icon: Settings },
  { id: "reparto", label: "Reparto", icon: Truck },
];

export default function OrderManagement() {
  const navigate = useNavigate();
  const [activeRole, setActiveRole] = useState("admin");
  const [activeTab, setActiveTab] = useState("pendientes");

  // Fetch counts for Admin
  const { data: openOrders } = useGetOrdersQuery({ status: "OPEN", limit: 1 });
  const { data: confirmedOrders } = useGetOrdersQuery({
    status: "CONFIRMED",
    limit: 1,
  });
  const { data: cancelledOrders } = useGetOrdersQuery({
    status: "CANCELLED",
    active: false,
    limit: 1,
  });

  // Fetch counts for Warehouse (some overlaps with admin)
  const { data: preparingOrders } = useGetOrdersQuery({
    status: "PREPARING",
    limit: 1,
  });
  const { data: readyOrders } = useGetOrdersQuery({
    status: "READY",
    limit: 1,
  });

  const counts = {
    admin: {
      pendientes: openOrders?.total || 0,
      planificacion: confirmedOrders?.total || 0,
      cancelados: cancelledOrders?.total || 0,
    },
    deposito: {
      preparacion: confirmedOrders?.total || 0,
      carga: readyOrders?.total || 0,
      cancelados: cancelledOrders?.total || 0,
    },
    reparto: {
      entrega: (readyOrders?.total || 0) + (preparingOrders?.total || 0), // Simplifying for now
      historial: cancelledOrders?.total || 0,
    },
  };

  return (
    <div className="min-h-screen bg-[#070708] text-white p-4 md:p-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-6 mb-5 md:mb-8">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-[#dba100] rounded-xl md:rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(219,161,0,0.3)] shrink-0">
            <ClipboardList className="text-black w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div className="flex-1">
            <h1 className="text-xl md:text-3xl font-black tracking-tight leading-none">
              Gestión de <span className="text-[#dba100]">Ordenes</span>
            </h1>
            <p className="text-zinc-600 text-[10px] md:text-sm font-medium mt-1">
              Panel operativo omnicanal
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 w-full md:flex md:w-auto">
          {/* Role Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="w-full md:w-auto bg-zinc-900/50 border-zinc-800 hover:bg-zinc-800 text-zinc-300 font-bold rounded-xl h-10 md:h-11 px-3 md:px-4 gap-2 border-0 text-xs md:text-sm"
              >
                {React.createElement(
                  ROLES.find((r) => r.id === activeRole).icon,
                  { className: "w-3.5 h-3.5 text-[#dba100]" },
                )}
                <span className="truncate">
                  {ROLES.find((r) => r.id === activeRole).label}
                </span>
                <ChevronDown className="w-3 h-3 text-zinc-500 shrink-0 ml-auto md:ml-0" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-[#0a0a0a] border-zinc-800 text-white min-w-[200px] rounded-xl shadow-2xl">
              {ROLES.map((role) => (
                <DropdownMenuItem
                  key={role.id}
                  disabled={role.disabled}
                  className="gap-3 py-3 md:py-2"
                  onClick={() => {
                    setActiveRole(role.id);
                    if (role.id === "reparto") setActiveTab("entrega");
                    else if (role.id === "deposito")
                      setActiveTab("preparacion");
                    else setActiveTab("pendientes");
                  }}
                >
                  {React.createElement(role.icon, {
                    className: `w-4 h-4 ${activeRole === role.id ? "text-black" : "text-[#dba100]"}`,
                  })}
                  <span className="font-bold">{role.label}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            className="w-full md:w-auto bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black px-4 md:px-6 h-10 md:h-11 rounded-xl uppercase tracking-widest text-[10px] md:text-xs transition-all active:scale-95 shadow-[0_0_20px_rgba(219,161,0,0.2)]"
            onClick={() => navigate("/ventas/nueva")}
          >
            <Plus className="w-3.5 h-3.5 md:mr-2" />
            <span className="hidden md:inline">Nueva Orden</span>
            <span className="md:hidden">NUEVA</span>
          </Button>
        </div>
      </div>

      {/* Main Content Areas */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4 md:space-y-6"
      >
        <div className="flex items-center justify-between bg-zinc-900/40 p-1 md:p-1.5 rounded-xl md:rounded-2xl border border-zinc-900/50 backdrop-blur-sm sticky top-2 z-40 overflow-x-auto no-scrollbar">
          <TabsList className="bg-transparent h-auto p-0 flex gap-1 md:gap-2">
            {activeRole === "admin" ? (
              <>
                <TabsTrigger
                  value="pendientes"
                  className="relative data-[state=active]:bg-transparent data-[state=active]:text-white text-zinc-500 font-black text-[9px] md:text-sm uppercase tracking-widest px-4 md:px-8 py-3 md:py-4 rounded-none transition-all grow shrink-0 border-b-2 border-transparent data-[state=active]:border-[#dba100]"
                >
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <ClipboardList className="w-3 h-3 md:w-5 h-5 shrink-0" />
                    <span>Pendientes ({counts.admin.pendientes})</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger
                  value="planificacion"
                  className="relative data-[state=active]:bg-transparent data-[state=active]:text-white text-zinc-500 font-black text-[9px] md:text-sm uppercase tracking-widest px-4 md:px-8 py-3 md:py-4 rounded-none transition-all grow shrink-0 border-b-2 border-transparent data-[state=active]:border-[#dba100]"
                >
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <Calendar className="w-3 h-3 md:w-5 h-5 shrink-0" />
                    <span>Planificación ({counts.admin.planificacion})</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger
                  value="cancelados"
                  className="relative data-[state=active]:bg-transparent data-[state=active]:text-white text-zinc-500 font-black text-[9px] md:text-sm uppercase tracking-widest px-4 md:px-8 py-3 md:py-4 rounded-none transition-all grow shrink-0 border-b-2 border-transparent data-[state=active]:border-[#dba100]"
                >
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <XCircle className="w-3 h-3 md:w-5 h-5 shrink-0" />
                    <span>Cancelados ({counts.admin.cancelados})</span>
                  </div>
                </TabsTrigger>
              </>
            ) : activeRole === "deposito" ? (
              <>
                <TabsTrigger
                  value="preparacion"
                  className="relative data-[state=active]:bg-transparent data-[state=active]:text-white text-zinc-500 font-black text-[9px] md:text-sm uppercase tracking-widest px-4 md:px-8 py-3 md:py-4 rounded-none transition-all grow shrink-0 border-b-2 border-transparent data-[state=active]:border-[#dba100]"
                >
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <Package className="w-3 h-3 md:w-5 h-5 shrink-0" />
                    <span>Preparacion ({counts.deposito.preparacion})</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger
                  value="carga"
                  className="relative data-[state=active]:bg-transparent data-[state=active]:text-white text-zinc-500 font-black text-[9px] md:text-sm uppercase tracking-widest px-4 md:px-8 py-3 md:py-4 rounded-none transition-all grow shrink-0 border-b-2 border-transparent data-[state=active]:border-[#dba100]"
                >
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <Truck className="w-3 h-3 md:w-5 h-5 shrink-0" />
                    <span>Carga ({counts.deposito.carga})</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger
                  value="cancelados"
                  className="relative data-[state=active]:bg-transparent data-[state=active]:text-white text-zinc-500 font-black text-[9px] md:text-sm uppercase tracking-widest px-4 md:px-8 py-3 md:py-4 rounded-none transition-all grow shrink-0 border-b-2 border-transparent data-[state=active]:border-[#dba100]"
                >
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <XCircle className="w-3 h-3 md:w-5 h-5 shrink-0" />
                    <span>Cancelados ({counts.deposito.cancelados})</span>
                  </div>
                </TabsTrigger>
              </>
            ) : (
              <>
                <TabsTrigger
                  value="entrega"
                  className="relative data-[state=active]:bg-transparent data-[state=active]:text-white text-zinc-500 font-black text-[9px] md:text-sm uppercase tracking-widest px-4 md:px-8 py-3 md:py-4 rounded-none transition-all grow shrink-0 border-b-2 border-transparent data-[state=active]:border-[#dba100]"
                >
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <Truck className="w-3 h-3 md:w-5 h-5 shrink-0" />
                    <span>Entrega ({counts.reparto.entrega})</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger
                  value="historial"
                  className="relative data-[state=active]:bg-transparent data-[state=active]:text-white text-zinc-500 font-black text-[9px] md:text-sm uppercase tracking-widest px-4 md:px-8 py-3 md:py-4 rounded-none transition-all grow shrink-0 border-b-2 border-transparent data-[state=active]:border-[#dba100]"
                >
                  <div className="flex items-center gap-1.5 md:gap-2">
                    <ClipboardList className="w-3 h-3 md:w-5 h-5 shrink-0" />
                    <span>Historial ({counts.reparto.historial})</span>
                  </div>
                </TabsTrigger>
              </>
            )}
          </TabsList>

          <div className="hidden md:flex items-center gap-3 px-4">
            <Button
              variant="ghost"
              size="icon"
              className="text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-xl"
            >
              <MoreVertical className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {activeRole === "admin" ? (
          <>
            <TabsContent value="pendientes" className="outline-none">
              <AdminPendientes />
            </TabsContent>
            <TabsContent value="planificacion" className="outline-none">
              <AdminPlanificacion />
            </TabsContent>
            <TabsContent value="cancelados" className="outline-none">
              <AdminCancelados />
            </TabsContent>
          </>
        ) : activeRole === "deposito" ? (
          <>
            <TabsContent value="preparacion" className="outline-none">
              <WarehousePreparacion />
            </TabsContent>
            <TabsContent value="carga" className="outline-none">
              <WarehouseCarga />
            </TabsContent>
            <TabsContent value="cancelados" className="outline-none">
              <WarehouseCancelados />
            </TabsContent>
          </>
        ) : (
          <>
            <TabsContent value="entrega" className="outline-none">
              <RepartoEntrega />
            </TabsContent>
            <TabsContent value="historial" className="outline-none">
              <RepartoFinalizados />
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
