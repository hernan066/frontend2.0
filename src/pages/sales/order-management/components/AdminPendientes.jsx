import React from "react";
import {
  useGetOrdersQuery,
  useApproveOrderMutation,
  useDeleteOrderMutation,
} from "@/api/salesApi";
import { formatPrice } from "@/utils/formaPrice";
import { DRLoading } from "@/components/DRLoading";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Globe,
  MessageSquare,
  Layout,
  Truck,
} from "lucide-react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const SOURCE_CONFIG = {
  DASHBOARD: { label: "Dash", icon: Layout, color: "zinc" },
  BOT: { label: "Bot", icon: MessageSquare, color: "green" },
  WEB: { label: "Web", icon: Globe, color: "blue" },
  PRE_SALES: { label: "Pre", icon: Smartphone, color: "amber" },
  TPV: { label: "TPV", icon: Truck, color: "indigo" },
};

export default function AdminPendientes() {
  const navigate = useNavigate();
  const { data, isLoading, isFetching } = useGetOrdersQuery({
    status: "OPEN",
    limit: 100,
  });

  const [approveOrder] = useApproveOrderMutation();
  const [deleteOrder] = useDeleteOrderMutation();

  const handleApprove = async (id, code) => {
    const result = await Swal.fire({
      title: "¿Aprobar Orden?",
      text: `Se confirmará la orden ${code} para su preparación.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, Aprobar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dba100",
      background: "#0a0a0a",
      color: "#fff",
      customClass: {
        popup: "rounded-3xl border border-zinc-800 shadow-2xl",
        confirmButton:
          "rounded-xl font-bold uppercase tracking-widest text-xs px-6 py-3",
        cancelButton:
          "rounded-xl font-bold uppercase tracking-widest text-xs px-6 py-3",
      },
    });

    if (result.isConfirmed) {
      try {
        await approveOrder({ id }).unwrap();
        Swal.fire({
          icon: "success",
          title: "Orden Aprobada",
          timer: 1500,
          showConfirmButton: false,
          background: "#0a0a0a",
          color: "#fff",
        });
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error.data?.msg || "No se pudo aprobar la orden.",
          background: "#0a0a0a",
          color: "#fff",
        });
      }
    }
  };

  const handleCancel = async (id, code) => {
    const result = await Swal.fire({
      title: "¿Eliminar Orden?",
      text: `Esta acción es permanente para la orden ${code}.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, Eliminar",
      cancelButtonText: "No, mantener",
      confirmButtonColor: "#ef4444",
      background: "#0a0a0a",
      color: "#fff",
    });

    if (result.isConfirmed) {
      try {
        await deleteOrder(id).unwrap();
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "No se pudo eliminar la orden.",
        });
      }
    }
  };

  if (isLoading || isFetching) return <DRLoading />;

  const orders = data?.data?.orders || [];

  return (
    <div className="space-y-4">
      {/* Table Header (Desktop) */}
      <div className="hidden lg:grid grid-cols-[120px_1fr_100px_100px_120px_140px_160px_1fr] gap-4 px-6 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-500">
        <div>Codigo</div>
        <div>Cliente</div>
        <div>Origen</div>
        <div>Tipo</div>
        <div>Fecha</div>
        <div className="text-right">Total</div>
        <div>Alertas</div>
        <div className="text-right">Acciones</div>
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {orders.length === 0 ? (
          <div className="bg-[#0a0a0a] border border-zinc-900 rounded-3xl p-20 flex flex-col items-center justify-center text-zinc-600">
            <CheckCircle2 className="w-12 h-12 mb-4 opacity-10" />
            <p className="font-bold uppercase tracking-widest text-xs">
              No hay órdenes pendientes de revisión
            </p>
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order._id}
              className="group bg-[#0c0c0d] border border-zinc-900 hover:border-[#dba100]/50 rounded-2xl md:rounded-3xl p-4 md:p-6 transition-all duration-300 hover:shadow-[0_0_30px_rgba(219,161,0,0.05)]"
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
                  <Badge className="bg-[#dba100]/10 text-[#dba100] border border-[#dba100]/20 font-black text-[8px] md:text-[9px] px-1.5 md:px-2 py-0.5 rounded-md uppercase shrink-0">
                    Pendiente
                  </Badge>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <Badge
                    variant="outline"
                    className="border-zinc-800/50 bg-zinc-900/30 text-[8px] text-zinc-500 font-bold px-1.5 py-0.5 rounded-md flex items-center gap-1"
                  >
                    {React.createElement(
                      SOURCE_CONFIG[order.orderGenerationType]?.icon || Layout,
                      { className: "w-2.5 h-2.5" },
                    )}
                    {SOURCE_CONFIG[order.orderGenerationType]?.label}
                  </Badge>
                  <span className="text-[9px] text-zinc-600 font-bold uppercase tracking-tighter">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 bg-zinc-950/40 p-2.5 md:p-3 rounded-xl border border-zinc-900/50">
                  <div className="flex flex-col">
                    <span className="text-[8px] font-black text-zinc-600 uppercase tracking-tighter mb-0.5 opacity-50">
                      Total
                    </span>
                    <span className="text-lg md:text-xl font-black text-white tracking-tight">
                      {formatPrice(order.totals?.amount || 0)}
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    <Button
                      size="icon"
                      variant="outline"
                      className="w-9 h-9 md:w-10 md:h-10 bg-zinc-950 border-zinc-900 text-zinc-500 active:bg-zinc-800 rounded-xl"
                      onClick={() =>
                        navigate(`/ventas/ordenes/editar/${order._id}`)
                      }
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      className="bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black px-4 md:px-5 h-9 md:h-10 rounded-xl uppercase tracking-widest text-[9px] md:text-[10px] shadow-lg shadow-[#dba100]/5"
                      onClick={() => handleApprove(order._id, order.code)}
                    >
                      Aprobar
                    </Button>
                  </div>
                </div>
              </div>

              {/* Desktop View */}
              <div className="hidden lg:grid grid-cols-[120px_1fr_100px_100px_120px_140px_160px_1fr] gap-4 items-center">
                <div className="font-black text-white text-sm">
                  {order.code}
                </div>
                <div>
                  <div className="font-bold text-white text-sm truncate max-w-[200px]">
                    {order.business?.legalName ||
                      order.customer?.name ||
                      "Sin cliente"}
                  </div>
                  <div className="text-[10px] text-zinc-600 font-medium">
                    CUIL: {order.business?.cuil || "N/A"}
                  </div>
                </div>
                <div className="flex justify-center">
                  <div className="flex items-center gap-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-900 group-hover:border-zinc-800 transition-colors">
                    {React.createElement(
                      SOURCE_CONFIG[order.orderGenerationType]?.icon || Layout,
                      { className: "w-3 h-3 text-[#dba100]" },
                    )}
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-tighter">
                      {SOURCE_CONFIG[order.orderGenerationType]?.label}
                    </span>
                  </div>
                </div>
                <div>
                  <Badge className="bg-blue-500/10 text-blue-400 border-0 font-black text-[9px] px-2.5 py-1 rounded-lg uppercase tracking-wider">
                    Pendiente
                  </Badge>
                </div>
                <div className="text-zinc-500 font-bold text-xs">
                  {new Date(order.createdAt).toLocaleDateString()}
                </div>
                <div className="text-right font-black text-white text-base">
                  {formatPrice(order.totals?.amount || 0)}
                </div>
                <div className="flex flex-wrap gap-1">
                  {order.totals?.amount > 100000 && (
                    <Badge className="bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[9px] font-black px-2 py-0.5 rounded-md flex items-center gap-1">
                      <AlertCircle className="w-2.5 h-2.5" /> MONTO ALTO
                    </Badge>
                  )}
                  {!order.business && (
                    <Badge className="bg-rose-500/10 text-rose-500 border border-rose-500/20 text-[9px] font-black px-2 py-0.5 rounded-md">
                      SIN NEGOCIO
                    </Badge>
                  )}
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="w-10 h-10 text-zinc-600 hover:text-white hover:bg-zinc-900 rounded-xl"
                    onClick={() =>
                      navigate(`/ventas/ordenes/editar/${order._id}`)
                    }
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="w-10 h-10 text-zinc-600 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl"
                    onClick={() => handleCancel(order._id, order.code)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <Button
                    className="bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black px-6 h-10 rounded-xl uppercase tracking-widest text-[10px] shadow-lg shadow-[#dba100]/10"
                    onClick={() => handleApprove(order._id, order.code)}
                  >
                    Aprobar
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
