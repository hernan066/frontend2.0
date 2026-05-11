import React from "react";
import { useGetOrdersQuery, useBulkUpdateOrdersMutation } from "@/api/salesApi";
import { DRLoading } from "@/components/DRLoading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, MapPin, Box, PlayCircle, CheckCircle2 } from "lucide-react";
import Swal from "sweetalert2";

export default function WarehousePreparacion() {
  const { data: ordersData, isLoading } = useGetOrdersQuery({
    // Only show CONFIRMED orders (waiting to be picked)
    status: "CONFIRMED",
    active: true,
    limit: 100,
  });

  const [bulkUpdate, { isLoading: isUpdating }] = useBulkUpdateOrdersMutation();

  const orders = ordersData?.data?.orders || [];

  const handleStatusUpdate = async (orderId, newStatus, successText) => {
    try {
      await bulkUpdate({
        ids: [orderId],
        status: newStatus,
      }).unwrap();

      Swal.fire({
        icon: "success",
        title: "Éxito",
        text: successText,
        timer: 1500,
        showConfirmButton: false,
        background: "#0a0a0a",
        color: "#fff",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo actualizar el estado",
        background: "#0a0a0a",
        color: "#fff",
      });
    }
  };

  if (isLoading) return <DRLoading />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">
            Ordenes a <span className="text-[#dba100]">Preparar</span>
          </h2>
          <p className="text-zinc-500 text-xs md:text-sm font-medium">
            Hay mercadería que separar del stock
          </p>
        </div>

        <Badge className="bg-zinc-900 border-zinc-800 text-zinc-400 font-black h-8 px-3 gap-2 flex-1 md:flex-none justify-center">
          <PlayCircle className="w-3 h-3 text-[#dba100]" />
          {orders.length} POR PREPARAR
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {orders.length === 0 ? (
          <div className="col-span-full py-20 text-center flex flex-col items-center justify-center bg-zinc-900/20 rounded-3xl border border-dashed border-zinc-800">
            <Package className="w-12 h-12 text-zinc-800 mb-4" />
            <p className="text-zinc-600 font-black uppercase tracking-widest text-sm">
              No hay pedidos pendientes de preparación
            </p>
          </div>
        ) : (
          orders.map((order) => (
            <Card
              key={order._id}
              className="bg-[#0a0a0a] border-zinc-900 shadow-2xl overflow-hidden transition-all duration-300 hover:border-zinc-700 group"
            >
              <CardContent className="p-0">
                {/* Order Header */}
                <div className="p-4 md:p-5 flex justify-between items-start gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm md:text-base font-black text-white tracking-tight">
                        #{order.code}
                      </span>
                      <Badge className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md bg-[#dba100]/10 text-[#dba100] border-[#dba100]/20">
                        Pendiente
                      </Badge>
                    </div>
                    <h3 className="text-xs md:text-sm font-bold text-zinc-400 truncate tracking-tight">
                      {order.business?.legalName || order.customer?.name}
                    </h3>
                  </div>
                  <div className="text-right shrink-0">
                    <Badge
                      variant="outline"
                      className="border-zinc-800 text-zinc-600 text-[9px] font-black uppercase flex items-center gap-1"
                    >
                      <MapPin className="w-2.5 h-2.5" />
                      {order.business?.deliveryZone?.name || "Sin Zona"}
                    </Badge>
                  </div>
                </div>

                {/* Items Preview */}
                <div className="px-4 md:px-5 pb-4 md:pb-5">
                  <div className="bg-zinc-950/50 rounded-2xl border border-zinc-900 p-3 md:p-4 space-y-3">
                    <p className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.2em] mb-2">
                      Productos
                    </p>
                    <div className="space-y-2 max-h-[120px] overflow-y-auto no-scrollbar">
                      {order.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between items-center group/item"
                        >
                          <span className="text-[11px] md:text-xs font-bold text-zinc-300 group-hover/item:text-white transition-colors truncate pr-4">
                            {item.name || "Producto desconocido"}
                          </span>
                          <span className="text-[11px] md:text-xs font-black text-[#dba100]">
                            x{item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="p-3 bg-zinc-950/30 border-t border-zinc-900/50">
                  <Button
                    onClick={() =>
                      handleStatusUpdate(
                        order._id,
                        "READY",
                        "Pedido marcado como Preparado y movido a Carga",
                      )
                    }
                    disabled={isUpdating}
                    className="w-full bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black uppercase tracking-widest text-[10px] h-10 md:h-11 rounded-xl shadow-lg shadow-[#dba100]/10"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" /> Marcar Preparado
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}
