import { useState } from "react";
import {
  Truck,
  Package,
  Search,
  MapPin,
  Clock,
  ChevronRight,
  Filter,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import {
  useGetOrdersQuery,
  useAssignOrderDeliveryMutation,
} from "@/api/salesApi";
import { useGetDeliveryTrucksQuery } from "@/api/deliveryTruckApi";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DRLoading } from "@/components/DRLoading";
import { formatPrice } from "@/utils/formaPrice";

export default function ShipmentAssignment() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: ordersData, isLoading: isLoadingOrders } = useGetOrdersQuery({
    limit: 100,
    status: "CONFIRMED", // Only confirmed orders can be assigned
  });

  const { data: trucksData, isLoading: isLoadingTrucks } =
    useGetDeliveryTrucksQuery();
  const [assignDelivery, { isLoading: isAssigning }] =
    useAssignOrderDeliveryMutation();

  const orders = ordersData?.data?.orders || [];
  const trucks = trucksData?.data?.deliveryTrucks || [];

  // Filter only delivery orders that are not yet delivered and are unassigned
  const pendingOrders = orders.filter(
    (o) => o.orderType === "DELIVERY" && o.logisticStatus === "UNASSIGNED"
  );

  const filteredOrders = pendingOrders.filter(
    (o) =>
      o.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.business?.legalName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAssign = async (orderId, truckId) => {
    if (!truckId) return;

    try {
      await assignDelivery({ id: orderId, deliveryTruckId: truckId }).unwrap();
      Swal.fire({
        title: "Asignación Exitosa",
        text: "La orden ha sido asignada al transporte correctamente.",
        icon: "success",
        toast: true,
        position: "top-end",
        timer: 3000,
        showConfirmButton: false,
        background: "#0a0a0a",
        color: "#fff",
      });
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: error?.data?.msg || "No se pudo realizar la asignación.",
        icon: "error",
        confirmButtonColor: "#ef4444",
        background: "#0a0a0a",
        color: "#fff",
      });
    }
  };

  if (isLoadingOrders || isLoadingTrucks) return <DRLoading />;

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-zinc-500 mb-2">
            <Button
              variant="ghost"
              size="sm"
              className="p-0 h-auto hover:bg-transparent text-zinc-500 hover:text-[#dba100] transition-colors"
              onClick={() => navigate("/ventas/ordenes")}
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Volver a Órdenes
            </Button>
            <span className="text-[10px] font-black uppercase tracking-widest">
              / Logística de Envíos
            </span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Asignación de <span className="text-[#dba100]">Transportes</span>
          </h1>
          <p className="text-zinc-500 text-sm font-medium">
            Vincula órdenes confirmadas con camiones disponibles para reparto.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge className="bg-[#dba100]/10 text-[#dba100] border-[#dba100]/20 px-3 py-1 font-black uppercase tracking-widest text-[10px]">
            {pendingOrders.length} Pendientes de Asignación
          </Badge>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-[#0a0a0a] border-zinc-900 border-l-4 border-l-[#dba100]">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-zinc-950 flex items-center justify-center border border-zinc-900">
              <Package className="w-6 h-6 text-[#dba100]" />
            </div>
            <div>
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                Órdenes S/A
              </p>
              <p className="text-2xl font-black text-white">
                {pendingOrders.length}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#0a0a0a] border-zinc-900 border-l-4 border-l-blue-500">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-zinc-950 flex items-center justify-center border border-zinc-900">
              <Truck className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                Camiones Activos
              </p>
              <p className="text-2xl font-black text-white">{trucks.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Orders List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-4 mb-2">
            <div className="relative flex-1 group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500 group-focus-within:text-[#dba100] transition-colors" />
              <Input
                placeholder="Buscar por código u orden..."
                className="pl-10 bg-[#0a0a0a] border-zinc-900 h-11 transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              className="border-zinc-900 text-zinc-400 font-black h-11"
            >
              <Filter className="w-4 h-4 mr-2" /> FILTRAR
            </Button>
          </div>

          <ScrollArea className="h-[600px] pr-4">
            <div className="grid gap-4">
              {filteredOrders.length === 0 ? (
                <div className="p-20 text-center bg-[#0a0a0a] border border-dashed border-zinc-900 rounded-3xl">
                  <Package className="w-12 h-12 text-zinc-800 mx-auto mb-4" />
                  <p className="text-zinc-500 font-bold uppercase tracking-widest text-sm">
                    No hay órdenes para asignar
                  </p>
                </div>
              ) : (
                filteredOrders.map((order) => (
                  <OrderAssignmentCard
                    key={order._id}
                    order={order}
                    trucks={trucks}
                    onAssign={handleAssign}
                    isAssigning={isAssigning}
                  />
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Truck Status Sidebar */}
        <div className="space-y-6">
          <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <Truck className="h-4 w-4 text-[#dba100]" /> Estado de Flota
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {trucks.map((truck) => (
                <div
                  key={truck._id}
                  className="p-3 bg-zinc-950 rounded-xl border border-zinc-900 flex items-center justify-between group hover:border-zinc-700 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center border border-zinc-800">
                      <Truck className="w-4 h-4 text-zinc-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">
                        {truck.user?.name} {truck.user?.lastName}
                      </p>
                      <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest">
                        {truck.patent}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-[8px] border-zinc-800 text-zinc-500 uppercase"
                  >
                    Disponible
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function OrderAssignmentCard({ order, trucks, onAssign, isAssigning }) {
  const [selectedTruck, setSelectedTruck] = useState("");

  return (
    <Card className="bg-[#0a0a0a] border-zinc-900 hover:border-zinc-800 transition-all group overflow-hidden">
      <div className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex gap-4">
          <div className="w-14 h-14 rounded-2xl bg-zinc-950 border border-zinc-900 flex items-center justify-center shrink-0">
            <Package className="w-7 h-7 text-zinc-800 group-hover:text-[#dba100] transition-colors" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-lg font-black text-white leading-none">
                #{order.code}
              </h4>
              <Badge
                variant="outline"
                className="text-[8px] border-zinc-900 font-black text-zinc-500 uppercase"
              >
                {order.orderGenerationType}
              </Badge>
            </div>
            <p className="text-xs font-bold text-zinc-400 mb-1">
              {order.business?.legalName || "Cliente Final"}
            </p>
            <div className="flex items-center gap-3 text-[10px]">
              <span className="flex items-center gap-1 text-zinc-500 font-medium">
                <MapPin className="w-3 h-3" /> {order.business?.city || "Local"}
              </span>
              <span className="flex items-center gap-1 text-zinc-500 font-medium">
                <Clock className="w-3 h-3" />{" "}
                {new Date(order.createdAt).toLocaleDateString()}
              </span>
              <span className="text-[#dba100] font-black">
                {formatPrice(order.totals?.amount || 0)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <Select value={selectedTruck} onValueChange={setSelectedTruck}>
            <SelectTrigger className="w-full md:w-[220px] bg-zinc-950 border-zinc-900 h-10 text-xs font-bold rounded-xl focus:border-[#dba100]">
              <SelectValue placeholder="Seleccionar camión..." />
            </SelectTrigger>
            <SelectContent className="bg-[#0a0a0a] border-zinc-800 text-zinc-200">
              {trucks.map((truck) => (
                <SelectItem
                  key={truck._id}
                  value={truck._id}
                  className="font-bold focus:bg-[#dba100] focus:text-black"
                >
                  {truck.user?.name} ({truck.patent})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            className="bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black h-10 px-6 rounded-xl text-xs uppercase tracking-widest disabled:opacity-50"
            disabled={!selectedTruck || isAssigning}
            onClick={() => onAssign(order._id, selectedTruck)}
          >
            ASIGNAR
          </Button>
        </div>
      </div>
    </Card>
  );
}
