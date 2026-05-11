import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  Truck,
  MessageSquare,
  Globe,
  Smartphone,
  Layout,
  Filter,
  PlusCircle,
  LayoutGrid,
  List,
  Plus,
  Search,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useGetOrdersQuery,
  useMarkAsPreparingMutation,
  useUpdateOrderMutation,
} from "@/api/salesApi";
import { formatPrice } from "@/utils/formaPrice";
import { useNavigate } from "react-router-dom";
import { DRLoading } from "@/components/DRLoading";
import Swal from "sweetalert2";

// Componentes Refactorizados
import OrderCard from "./components/OrderCard";
import OrderTable from "./components/OrderTable";
import PaginationFooter from "./components/PaginationFooter";

const SOURCE_CONFIG = {
  DASHBOARD: { label: "Dashboard", icon: Layout, color: "zinc" },
  BOT: { label: "WhatsApp", icon: MessageSquare, color: "purple" },
  WEB: { label: "E-Commerce", icon: Globe, color: "emerald" },
  PRE_SALES: { label: "Pre-Ventas", icon: Smartphone, color: "amber" },
  TPV: { label: "TPV", icon: Truck, color: "blue" },
};

const STATUS_CONFIG = {
  OPEN: { label: "Abierta", color: "bg-amber-500/10 text-amber-500" },
  CONFIRMED: { label: "Confirmada", color: "bg-blue-500/10 text-blue-500" },
  PREPARING: { label: "Preparando", color: "bg-purple-500/10 text-purple-500" },
  READY: { label: "Lista", color: "bg-emerald-500/10 text-emerald-500" },
  ON_ROUTE: { label: "En Ruta", color: "bg-blue-600/10 text-blue-600" },
  SHIPPED: { label: "En Ruta", color: "bg-blue-600/10 text-blue-600" },
  COMPLETED: { label: "Completada", color: "bg-zinc-500/10 text-zinc-400" },
  CANCELLED: { label: "Cancelada", color: "bg-rose-500/10 text-rose-500" },
};

const LOGISTIC_STATUS_CONFIG = {
  UNASSIGNED: { label: "Sin Asignar", color: "bg-amber-500/10 text-amber-500" },
  ASSIGNED: { label: "Asignado", color: "bg-blue-500/10 text-blue-500" },
  ON_ROUTE: { label: "En Ruta", color: "bg-amber-500/10 text-amber-600" },
  DELIVERED: {
    label: "Entregado",
    color: "bg-emerald-500/10 text-emerald-500",
  },
  CANCELLED: { label: "Cancelado", color: "bg-rose-500/10 text-rose-500" },
};

const TABS = [
  { value: "ALL", label: "Todos" },
  ...Object.entries(SOURCE_CONFIG).map(([key, val]) => ({
    value: key,
    label: val.label,
  })),
];

export default function OrdersList() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  // Filters
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [logisticStatusFilter, setLogisticStatusFilter] = useState("ALL");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState("table"); // 'table' or 'grid'
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading, isFetching } = useGetOrdersQuery({
    source: activeTab === "ALL" ? undefined : activeTab,
    page,
    limit,
    startDate: dateRange.start || undefined,
    endDate: dateRange.end || undefined,
    status: statusFilter === "ALL" ? undefined : statusFilter,
    logisticStatus:
      logisticStatusFilter === "ALL" ? undefined : logisticStatusFilter,
  });

  const [markAsPreparing] = useMarkAsPreparingMutation();
  const [updateOrder] = useUpdateOrderMutation();

  const handleMarkAsPreparing = async (orderId) => {
    try {
      const result = await Swal.fire({
        title: "¿Comenzar preparación?",
        text: "La orden cambiará a estado 'En Preparación'.",
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#dba100",
        cancelButtonColor: "#18181b",
        confirmButtonText: "Sí, preparar",
        cancelButtonText: "Cancelar",
        background: "#0a0a0a",
        color: "#fff",
      });

      if (result.isConfirmed) {
        await markAsPreparing(orderId).unwrap();
        Swal.fire({
          title: "¡Éxito!",
          text: "Orden puesta en preparación.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
          background: "#0a0a0a",
          color: "#fff",
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: error.data?.msg || "No se pudo cambiar el estado.",
        icon: "error",
        background: "#0a0a0a",
        color: "#fff",
      });
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      const result = await Swal.fire({
        title: "¿Cancelar pedido?",
        text: "Esta acción no se puede deshacer.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#ef4444",
        cancelButtonColor: "#18181b",
        confirmButtonText: "Sí, cancelar",
        cancelButtonText: "No, mantener",
        background: "#0a0a0a",
        color: "#fff",
      });

      if (result.isConfirmed) {
        await updateOrder({ id: orderId, status: "CANCELLED" }).unwrap();
        Swal.fire({
          title: "Cancelado",
          text: "El pedido ha sido cancelado.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
          background: "#0a0a0a",
          color: "#fff",
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: error.data?.msg || "No se pudo cancelar el pedido.",
        icon: "error",
        background: "#0a0a0a",
        color: "#fff",
      });
    }
  };

  // Reset page when filters change
  React.useEffect(() => {
    setPage(1);
  }, [activeTab, searchTerm, dateRange, statusFilter, logisticStatusFilter]);

  const filteredOrders = data?.data?.orders?.filter(
    (order) =>
      order.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.business?.legalName || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
  );

  /* Counts active filters */
  const activeFiltersCount = [
    dateRange.start,
    dateRange.end,
    statusFilter !== "ALL",
    logisticStatusFilter !== "ALL",
  ].filter(Boolean).length;

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Central de <span className="text-[#dba100]">Órdenes</span>
          </h1>
          <p className="text-zinc-500 text-sm font-medium">
            Gestión omnicanal de pedidos y flujo de transformación a venta.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black px-6 h-11 rounded-xl uppercase tracking-widest text-xs">
                <Plus className="w-4 h-4 mr-2" /> Nueva Venta
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-[#0a0a0a] border-zinc-800 text-white min-w-[200px]">
              <DropdownMenuItem
                className="font-bold focus:bg-[#dba100] focus:text-black py-3 cursor-pointer"
                onClick={() => navigate("/ventas/nueva")}
              >
                <FileText className="w-4 h-4 mr-2" /> Nueva Orden (Estándar)
              </DropdownMenuItem>
              <DropdownMenuItem
                className="font-bold focus:bg-[#dba100] focus:text-black py-3 cursor-pointer"
                onClick={() => navigate("/ventas/quick-order")}
              >
                <PlusCircle className="w-4 h-4 mr-2 text-[#dba100]" /> Nueva
                Venta Rápida (TPV)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Card className="bg-[#0a0a0a] border-zinc-900 shadow-xl overflow-hidden">
        <CardHeader className="border-b border-zinc-900 bg-zinc-950/50 pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <Tabs
              defaultValue="ALL"
              className="w-full md:w-auto"
              onValueChange={setActiveTab}
            >
              <TabsList className="bg-zinc-900 p-1 border border-zinc-800">
                {TABS.map((tab) => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="data-[state=active]:bg-[#dba100] data-[state=active]:text-black text-zinc-400 font-bold text-xs uppercase tracking-wider px-4"
                  >
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <div className="flex items-center gap-2">
              <div className="relative w-full md:w-64 group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-[#dba100] transition-colors" />
                <Input
                  placeholder="Buscar por código o negocio..."
                  className="pl-10 bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-600 focus:border-[#dba100] transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl p-1 gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className={`h-8 w-8 p-0 rounded-lg transition-all ${
                    viewMode === "table"
                      ? "bg-zinc-800 text-[#dba100] shadow-lg"
                      : "text-zinc-500 hover:text-white"
                  }`}
                  onClick={() => setViewMode("table")}
                >
                  <List className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`h-8 w-8 p-0 rounded-lg transition-all ${
                    viewMode === "grid"
                      ? "bg-zinc-800 text-[#dba100] shadow-lg"
                      : "text-zinc-500 hover:text-white"
                  }`}
                  onClick={() => setViewMode("grid")}
                >
                  <LayoutGrid className="w-4 h-4" />
                </Button>
              </div>

              <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                <DialogTrigger asChild>
                  <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-[#dba100] hover:border-[#dba100] cursor-pointer transition-all group">
                    <Filter className="w-4 h-4" />
                    {activeFiltersCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 flex items-center justify-center w-4 h-4 bg-[#dba100] text-black text-[9px] font-black rounded-full border-2 border-[#0a0a0a]">
                        {activeFiltersCount}
                      </span>
                    )}
                  </div>
                </DialogTrigger>
                <DialogContent className="bg-[#0a0a0a] border-zinc-900 text-white sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="uppercase tracking-widest text-sm font-black">
                      Filtros Avanzados
                    </DialogTitle>
                    <DialogDescription className="text-xs text-zinc-500">
                      Refina tu búsqueda por fecha, estado y logística.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-zinc-500">
                          Desde
                        </Label>
                        <Input
                          type="date"
                          className="bg-zinc-950 border-zinc-800 text-xs"
                          value={dateRange.start}
                          onClick={(e) => e.target.showPicker()}
                          onChange={(e) =>
                            setDateRange((prev) => ({
                              ...prev,
                              start: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold text-zinc-500">
                          Hasta
                        </Label>
                        <Input
                          type="date"
                          className="bg-zinc-950 border-zinc-800 text-xs"
                          value={dateRange.end}
                          onClick={(e) => e.target.showPicker()}
                          onChange={(e) =>
                            setDateRange((prev) => ({
                              ...prev,
                              end: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-zinc-500">
                        Estado de Orden
                      </Label>
                      <Select
                        value={statusFilter}
                        onValueChange={setStatusFilter}
                      >
                        <SelectTrigger className="bg-zinc-950 border-zinc-800 text-xs">
                          <SelectValue placeholder="Todos" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-950 border-zinc-800">
                          <SelectItem value="ALL">Todos</SelectItem>
                          <SelectItem value="OPEN">Abierta</SelectItem>
                          <SelectItem value="CONFIRMED">Confirmada</SelectItem>
                          <SelectItem value="PREPARING">Preparando</SelectItem>
                          <SelectItem value="READY">Lista</SelectItem>
                          <SelectItem value="LOADING">Cargando</SelectItem>
                          <SelectItem value="LOADED">
                            Cargada / Despachada
                          </SelectItem>
                          <SelectItem value="COMPLETED">Completada</SelectItem>
                          <SelectItem value="CANCELLED">Cancelada</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-bold text-zinc-500">
                        Estado Logístico
                      </Label>
                      <Select
                        value={logisticStatusFilter}
                        onValueChange={setLogisticStatusFilter}
                      >
                        <SelectTrigger className="bg-zinc-950 border-zinc-800 text-xs">
                          <SelectValue placeholder="Todos" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-950 border-zinc-800">
                          <SelectItem value="ALL">Todos</SelectItem>
                          <SelectItem value="UNASSIGNED">
                            Sin Asignar
                          </SelectItem>
                          <SelectItem value="ASSIGNED">Asignada</SelectItem>
                          <SelectItem value="ON_ROUTE">En Ruta</SelectItem>
                          <SelectItem value="DELIVERED">Entregada</SelectItem>
                          <SelectItem value="FAILED">Fallida</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={() => {
                        setDateRange({ start: "", end: "" });
                        setStatusFilter("ALL");
                        setLogisticStatusFilter("ALL");
                      }}
                      variant="outline"
                      className="border-zinc-800 text-zinc-400 hover:text-white"
                    >
                      Limpiar
                    </Button>
                    <Button
                      onClick={() => setIsFilterOpen(false)}
                      className="bg-[#dba100] text-black font-bold"
                    >
                      Aplicar Filtros
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading || isFetching ? (
            <DRLoading />
          ) : (
            <div className="flex flex-col">
              {viewMode === "table" ? (
                <OrderTable
                  filteredOrders={filteredOrders}
                  SOURCE_CONFIG={SOURCE_CONFIG}
                  STATUS_CONFIG={STATUS_CONFIG}
                  LOGISTIC_STATUS_CONFIG={LOGISTIC_STATUS_CONFIG}
                  navigate={navigate}
                  formatPrice={formatPrice}
                  onMarkAsPreparing={handleMarkAsPreparing}
                  onCancelOrder={handleCancelOrder}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                  {filteredOrders?.length === 0 ? (
                    <div className="col-span-full h-32 flex items-center justify-center text-zinc-600 font-medium">
                      No se encontraron órdenes para este filtro.
                    </div>
                  ) : (
                    filteredOrders?.map((order) => (
                      <OrderCard
                        key={order._id}
                        order={order}
                        SOURCE_CONFIG={SOURCE_CONFIG}
                        STATUS_CONFIG={STATUS_CONFIG}
                        LOGISTIC_STATUS_CONFIG={LOGISTIC_STATUS_CONFIG}
                        navigate={navigate}
                        formatPrice={formatPrice}
                        onMarkAsPreparing={handleMarkAsPreparing}
                        onCancelOrder={handleCancelOrder}
                      />
                    ))
                  )}
                </div>
              )}
              <PaginationFooter
                page={page}
                setPage={setPage}
                totalPages={data?.totalPages}
                totalItems={data?.total}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
