import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  User,
  Package,
  Truck,
  DollarSign,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Printer,
  MapPin,
  ArrowRight,
  History,
} from "lucide-react";
import Swal from "sweetalert2";
import { format } from "date-fns";
import { es } from "date-fns/locale";

import { useGetOrderByIdQuery } from "@/api/salesApi";
import { useGetDeliveryTrucksQuery } from "@/api/deliveryTruckApi";
import { formatPrice } from "@/utils/formaPrice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DRLoading } from "@/components/DRLoading";
import { cn } from "@/lib/utils";

const STATUS_CONFIG = {
  OPEN: {
    label: "Abierta",
    color: "bg-blue-500/10 text-blue-500",
    icon: Clock,
  },
  CONFIRMED: {
    label: "Confirmada",
    color: "bg-[#dba100]/10 text-[#dba100]",
    icon: CheckCircle2,
  },
  PREPARING: {
    label: "En Preparación",
    color: "bg-purple-500/10 text-purple-500",
    icon: Package,
  },
  READY: {
    label: "Lista para Entrega",
    color: "bg-green-500/10 text-green-500",
    icon: Truck,
  },
  ON_ROUTE: {
    label: "En Ruta",
    color: "bg-blue-600/10 text-blue-600",
    icon: MapPin,
  },
  SHIPPED: {
    label: "En Ruta",
    color: "bg-blue-600/10 text-blue-600",
    icon: MapPin,
  },
  CANCELLED: {
    label: "Cancelada",
    color: "bg-rose-500/10 text-rose-500",
    icon: AlertCircle,
  },
  COMPLETED: {
    label: "Completada",
    color: "bg-emerald-500/10 text-emerald-500",
    icon: CheckCircle2,
  },
};

import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { OrderHistoryModal } from "@/components/orders/OrderHistoryModal";

import React from "react";
export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: orderData, isLoading, isError } = useGetOrderByIdQuery(id);
  const { data: trucksData } = useGetDeliveryTrucksQuery();

  const [isHistoryModalOpen, setIsHistoryModalOpen] = React.useState(false);

  const trucks = trucksData?.data?.deliveryTrucks || [];

  const order = orderData?.data?.order;
  const isConsumidorFinal = !order?.business && !order?.customer;

  if (isLoading) return <DRLoading />;
  if (isError || !order)
    return (
      <div className="p-8 text-center text-white">
        Orden no encontrada o error al cargar.
      </div>
    );

  const statusInfo = STATUS_CONFIG[order.status] || STATUS_CONFIG.OPEN;
  const StatusIcon = statusInfo.icon;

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
              / Detalle de Orden
            </span>
          </div>
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-black text-white tracking-tight">
              Orden <span className="text-[#dba100]">#{order.code}</span>
            </h1>
            <Badge
              className={cn(
                "px-3 py-1 font-black uppercase tracking-widest text-[10px]",
                statusInfo.color,
              )}
            >
              <StatusIcon className="w-3 h-3 mr-1.5" />
              {statusInfo.label}
            </Badge>
          </div>
          <p className="text-zinc-500 text-sm font-medium mt-1">
            Creada el{" "}
            {format(new Date(order.createdAt), "PPP 'a las' HH:mm", {
              locale: es,
            })}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="sm"
            className="bg-[#dba100] hover:bg-[#dba100]/90 text-zinc-950 font-bold"
            onClick={() => setIsHistoryModalOpen(true)}
          >
            <History className="w-4 h-4 mr-2" /> Historial
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="border-zinc-800 text-zinc-400 font-bold hover:bg-zinc-950"
          >
            <Printer className="w-4 h-4 mr-2" /> Imprimir
          </Button>
        </div>
      </div>

      {/* Timeline */}
      <OrderTimeline order={order} />

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Items Table */}
          <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl overflow-hidden">
            <CardHeader className="border-b border-zinc-900 bg-zinc-950/20">
              <CardTitle className="text-zinc-100 text-lg font-black uppercase tracking-tight flex items-center gap-2">
                <Package className="h-5 w-5 text-[#dba100]" /> Productos
                solicitados
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-zinc-950/50">
                  <TableRow className="border-zinc-900 hover:bg-transparent">
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 pl-6">
                      Producto
                    </TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">
                      Cantidad
                    </TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">
                      Precio
                    </TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-right pr-6">
                      Subtotal
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.map((item, idx) => (
                    <TableRow
                      key={idx}
                      className="border-zinc-900/50 hover:bg-zinc-900/20 transition-colors"
                    >
                      <TableCell className="pl-6 py-4">
                        <div className="flex items-center gap-3">
                          {item.img ? (
                            <img
                              src={item.img}
                              alt={item.name}
                              className="w-10 h-10 rounded-lg object-cover bg-zinc-900"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-zinc-900 flex items-center justify-center">
                              <Package className="w-5 h-5 text-zinc-700" />
                            </div>
                          )}
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-zinc-200">
                              {item.name}
                            </span>
                            <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">
                              {item.product?.sku || "SKU-N/A"}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-bold text-zinc-300">
                        {item.quantity} {item.product?.unit || "unid."}
                      </TableCell>
                      <TableCell className="text-center font-bold text-zinc-300">
                        {formatPrice(item.unitPrice)}
                      </TableCell>
                      <TableCell className="text-right pr-6 font-black text-[#dba100]">
                        {formatPrice(item.total)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
            <Separator className="bg-zinc-900" />
            <div className="p-6 bg-zinc-950/20">
              <div className="flex flex-col items-end space-y-2">
                <div className="flex justify-between w-full max-w-[240px] text-xs">
                  <span className="text-zinc-500 font-black uppercase tracking-widest">
                    Subtotal
                  </span>
                  <span className="text-white font-bold">
                    {formatPrice(order.totals.amount)}
                  </span>
                </div>
                <div className="flex justify-between w-full max-w-[240px] text-xs">
                  <span className="text-zinc-500 font-black uppercase tracking-widest">
                    Impuestos
                  </span>
                  <span className="text-white font-bold">{formatPrice(0)}</span>
                </div>
                <Separator className="bg-zinc-900 my-2 w-full max-w-[240px]" />
                <div className="flex justify-between w-full max-w-[240px] items-center">
                  <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">
                    Total
                  </span>
                  <span className="text-2xl font-black text-[#dba100]">
                    {formatPrice(order.totals.amount)}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Logistics & Delivery */}
          {order.orderType === "DELIVERY" && !isConsumidorFinal && (
            <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
              <CardHeader>
                <CardTitle className="text-zinc-100 text-lg font-black uppercase tracking-tight flex items-center gap-2">
                  <Truck className="h-5 w-5 text-[#dba100]" /> Logística de
                  Entrega
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-8 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 block mb-1.5">
                      Canal de Venta
                    </label>
                    <div className="flex items-center gap-2 bg-zinc-950 p-3 rounded-xl border border-zinc-900">
                      <div className="w-8 h-8 rounded-lg bg-[#dba100]/10 flex items-center justify-center">
                        <ChevronRight className="w-4 h-4 text-[#dba100]" />
                      </div>
                      <span className="text-sm font-black text-white uppercase">
                        {order.orderGenerationType}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 block mb-1.5">
                      Tipo de Orden
                    </label>
                    <div className="flex items-center gap-2 bg-zinc-950 p-3 rounded-xl border border-zinc-900">
                      <span className="text-sm font-bold text-white uppercase underline decoration-[#dba100] decoration-2 underline-offset-4">
                        🚛 ENVÍO A DOMICILIO
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 block mb-1.5">
                      Estado Logístico
                    </label>
                    <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-900 flex justify-between items-center">
                      <span className="text-sm font-black text-white">
                        {order.logisticStatus}
                      </span>
                      <Badge
                        variant="outline"
                        className="border-zinc-800 text-zinc-500 text-[8px] uppercase"
                      >
                        {order.deliveryTruck ? "ASIGNADO" : "PENDIENTE"}
                      </Badge>
                    </div>
                  </div>
                  {order.deliveryTruck && (
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 block mb-1.5">
                        Transporte
                      </label>
                      <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-900">
                        <span className="text-sm font-bold text-white transition-all hover:text-[#dba100] cursor-pointer inline-flex items-center">
                          {order.deliveryTruck.user.name}{" "}
                          {order.deliveryTruck.user.lastName}
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {isConsumidorFinal && (
            <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-2xl p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#dba100]/10 flex items-center justify-center shrink-0">
                <Package className="w-6 h-6 text-[#dba100]" />
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase tracking-tight">
                  Venta de Mostrador
                </h4>
                <p className="text-xs text-zinc-500">
                  Transacción local inmediata sin logística de despacho externa.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
          {/* Original Message Card (Bot) */}
          {order.originalMessage && (
            <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl overflow-hidden relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardHeader className="pb-2">
                <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-green-500/20 flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  </div>
                  Mensaje Original (IA)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-zinc-950/50 rounded-xl p-4 border border-zinc-900 font-mono text-xs text-zinc-400 whitespace-pre-wrap leading-relaxed">
                  {order.originalMessage}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Customer Card */}
          <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <User className="w-24 h-24" />
            </div>
            <CardHeader>
              <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <User className="h-4 w-4 text-[#dba100]" /> Cliente / Negocio
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-xl font-black text-white leading-tight">
                  {order.business?.legalName ||
                    order.business?.alias ||
                    "Cliente Final"}
                </h3>
                {order.business?.taxId && (
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mt-1">
                    CUIT: {order.business.taxId}
                  </p>
                )}
              </div>

              <Separator className="bg-zinc-900" />

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-900 flex items-center justify-center shrink-0">
                    <Truck className="w-4 h-4 text-zinc-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-0.5">
                      Dirección de Entrega
                    </p>
                    <p className="text-xs text-zinc-400 font-medium">
                      {order.business?.address || "Retiro en local"}
                      <br />
                      {order.business?.city}, {order.business?.province}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-900 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-zinc-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-0.5">
                      Notas de la Orden
                    </p>
                    <p className="text-xs text-zinc-400 italic">
                      "{order.notes || "Sin instrucciones adicionales."}"
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
            {order.business && (
              <div className="flex gap-2 w-full lg:w-auto mt-4 lg:mt-0">
                <Button
                  variant="outline"
                  className="w-full border-zinc-800 text-white font-black text-[10px] tracking-widest h-10 hover:border-[#dba100] transition-all"
                  onClick={() =>
                    navigate(`/intelligence/perfil/${order.business?._id}`)
                  }
                >
                  VER EXPEDIENTE 360
                </Button>
              </div>
            )}
          </Card>

          {/* Payment Status Card */}
          <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl overflow-hidden">
            <div
              className={cn(
                "h-1",
                order.paymentStatus === "PAID"
                  ? "bg-emerald-500"
                  : "bg-rose-500",
              )}
            />
            <CardHeader className="pb-2">
              <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-[#dba100]" /> Condición Pago
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Estado Contable
                </span>
                <Badge
                  className={cn(
                    "text-[9px] font-black uppercase tracking-tighter",
                    order.paymentStatus === "PAID"
                      ? "bg-emerald-500/10 text-emerald-500"
                      : "bg-rose-500/10 text-rose-500",
                  )}
                >
                  {order.paymentStatus}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Venta Generada
                </span>
                <span className="text-xs font-bold text-white">
                  {order.status === "OPEN" ? "NO (ORDEN PREVIA)" : "SÍ"}
                </span>
              </div>
              <Separator className="bg-zinc-900" />
              <p className="text-[9px] text-zinc-600 font-medium leading-relaxed italic">
                {order.status === "OPEN"
                  ? "* El pago solo puede registrarse una vez que la orden sea confirmada como venta."
                  : "* Transacción contable vinculada al Libro Mayor."}
              </p>
            </CardContent>
          </Card>

          {/* User / Attribution */}
          <Card className="bg-[#0a0a0a] border-zinc-900 shadow-2xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-zinc-100 text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <User className="h-4 w-4 text-[#dba100]" /> Atribución
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Operador
                </span>
                <span className="text-xs font-bold text-white">
                  {order.user?.name || "Sistema"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Canal de Origen
                </span>
                <Badge
                  variant="outline"
                  className="text-[9px] font-black border-zinc-800 text-zinc-400"
                >
                  {order.orderGenerationType}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <OrderHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        history={order.history}
      />
    </div>
  );
}
