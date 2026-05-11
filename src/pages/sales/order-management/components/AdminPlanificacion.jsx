import React from "react";
import {
  useGetOrdersQuery,
  useUpdateOrderMutation,
  useCancelOrderMutation,
} from "@/api/salesApi";
import { DRLoading } from "@/components/DRLoading";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Truck,
  Calendar,
  User,
  MapPin,
  Clock,
  Pencil,
  XCircle,
} from "lucide-react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function AdminPlanificacion() {
  const navigate = useNavigate();
  const { data, isLoading, isFetching } = useGetOrdersQuery({
    status: "CONFIRMED",
    limit: 100,
  });

  const [updateOrder] = useUpdateOrderMutation();
  const [cancelOrder] = useCancelOrderMutation();

  const handleCancelOrder = async (id, code) => {
    const { value: reason } = await Swal.fire({
      title: "¿Cancelar Orden?",
      text: `Indique el motivo de cancelación para la orden ${code}`,
      input: "text",
      inputPlaceholder: "Escriba el motivo...",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, cancelar",
      cancelButtonText: "Volver",
      confirmButtonColor: "#ef4444",
      background: "#0a0a0a",
      color: "#fff",
      inputValidator: (value) => {
        if (!value) {
          return "Debe escribir un motivo de cancelación";
        }
      },
      customClass: {
        input: "bg-zinc-900 border-zinc-800 text-white rounded-xl",
      },
    });

    if (reason) {
      try {
        await cancelOrder({ id, reason }).unwrap();
        Swal.fire({
          icon: "success",
          title: "Orden Cancelada",
          text: "La orden ha sido cancelada correctamente.",
          timer: 1500,
          showConfirmButton: false,
          background: "#0a0a0a",
          color: "#fff",
        });
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error.data?.msg || "No se pudo cancelar la orden.",
          background: "#0a0a0a",
          color: "#fff",
        });
      }
    }
  };

  const handleEditOrder = (id) => {
    navigate(`/ventas/editar/${id}`);
  };

  if (isLoading || isFetching) return <DRLoading />;

  const orders = data?.data?.orders || [];

  return (
    <div className="space-y-4">
      {/* Table Header (Desktop) */}
      <div className="hidden lg:grid grid-cols-[120px_1fr_140px_160px_120px_120px_1fr] gap-4 px-6 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-500">
        <div>Codigo</div>
        <div>Cliente</div>
        <div>Zona</div>
        <div>Repartidor</div>
        <div>Fecha</div>
        <div>Estado Prep.</div>
        <div className="text-right">Acciones</div>
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {orders.length === 0 ? (
          <div className="bg-[#0a0a0a] border border-zinc-900 rounded-3xl p-20 flex flex-col items-center justify-center text-zinc-600">
            <Calendar className="w-12 h-12 mb-4 opacity-10" />
            <p className="font-bold uppercase tracking-widest text-xs">
              No hay órdenes confirmadas esperando planificación
            </p>
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order._id}
              className="group bg-[#0c0c0d] border border-zinc-900 hover:border-[#dba100]/50 rounded-2xl md:rounded-3xl p-4 md:p-6 transition-all duration-300 shadow-sm"
            >
              {/* Mobile View */}
              <div className="lg:hidden">
                <div className="flex justify-between items-start mb-1.5 md:mb-2">
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-0.5">
                      #{order.code}
                    </span>
                    <h3 className="font-black text-white text-sm md:text-base leading-tight truncate pr-2">
                      {order.business?.legalName ||
                        order.customer?.name ||
                        "Sin cliente"}
                    </h3>
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-black text-[8px] md:text-[9px] px-1.5 md:px-2 py-0.5 rounded-md uppercase shrink-0">
                    Confirmado
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3 border-y border-zinc-900/40 mb-3">
                  <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-black text-zinc-600 uppercase tracking-tighter opacity-70">
                      Zona
                    </span>
                    <div className="flex items-center gap-1.5 text-zinc-400 font-bold text-[10px] md:text-[11px] truncate">
                      <MapPin className="w-2.5 h-2.5 text-[#dba100] shrink-0" />
                      {order.business?.deliveryZone?.name || "---"}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-black text-zinc-600 uppercase tracking-tighter opacity-70">
                      Repartidor
                    </span>
                    <div className="flex items-center gap-1.5 text-zinc-300 font-bold text-[10px] md:text-[11px] truncate">
                      <Truck className="w-2.5 h-2.5 text-[#dba100] shrink-0" />
                      {order.deliveryTruck?.user?.name || "Sin asignar"}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    className="flex-1 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-300 font-bold h-9 md:h-10 rounded-xl gap-2 border border-zinc-800/50 text-[10px] md:text-[11px]"
                    onClick={() => handleEditOrder(order._id)}
                  >
                    <Pencil className="w-3 h-3 md:w-3.5 md:h-3.5" /> Editar
                  </Button>
                  <Button
                    variant="outline"
                    className="w-9 h-9 md:w-10 md:h-10 bg-black border-zinc-800 text-rose-500 hover:text-rose-400 active:bg-zinc-900 rounded-xl shrink-0"
                    onClick={() => handleCancelOrder(order._id, order.code)}
                  >
                    <XCircle className="w-3.5 h-3.5 md:w-4 md:h-4" />
                  </Button>
                </div>
              </div>

              {/* Desktop View */}
              <div className="hidden lg:grid grid-cols-[120px_1fr_140px_160px_120px_120px_1fr] gap-4 items-center">
                <div className="font-black text-white text-sm">
                  {order.code}
                </div>
                <div className="font-bold text-white text-sm truncate">
                  {order.business?.legalName ||
                    order.customer?.name ||
                    "Sin cliente"}
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className="bg-zinc-950 border-zinc-800 text-zinc-400 px-3 py-1 rounded-lg text-[10px] font-bold"
                  >
                    {order.business?.deliveryZone?.name || "Sin Zona"}
                  </Badge>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-zinc-400 text-xs font-bold">
                    <div className="w-7 h-7 bg-zinc-900 rounded-lg flex items-center justify-center">
                      <User className="w-3 h-3 text-zinc-600" />
                    </div>
                    <span className="truncate">
                      {order.deliveryTruck?.user?.name || "Sin Asignar"}
                    </span>
                  </div>
                </div>
                <div className="text-zinc-500 font-bold text-xs flex items-center gap-1.5">
                  <Clock className="w-3.0 h-3.0 opacity-50" />
                  {order.deliveryDate
                    ? new Date(order.deliveryDate).toLocaleDateString()
                    : "No def."}
                </div>
                <div>
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-0 font-black text-[9px] px-2.5 py-1 rounded-lg uppercase tracking-wider">
                    Confirmado
                  </Badge>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    className="text-zinc-500 hover:text-white font-bold text-[10px] uppercase h-9 rounded-lg gap-2 border border-transparent hover:border-zinc-800"
                    onClick={() => handleEditOrder(order._id)}
                  >
                    <Pencil className="w-3.5 h-3.5" /> Editar
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="w-9 h-9 text-rose-700 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg"
                    onClick={() => handleCancelOrder(order._id, order.code)}
                    title="Cancelar Orden"
                  >
                    <XCircle className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
