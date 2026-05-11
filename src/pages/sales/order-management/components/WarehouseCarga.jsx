import React, { useMemo } from "react";
import { useGetOrdersQuery, useBulkUpdateOrdersMutation } from "@/api/salesApi";
import { DRLoading } from "@/components/DRLoading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Truck,
  Package,
  CheckCircle2,
  MapPin,
  Box,
  ChevronRight,
  Share2,
} from "lucide-react";
import Swal from "sweetalert2";

export default function WarehouseCarga() {
  const { data: ordersData, isLoading } = useGetOrdersQuery({
    // Only show READY orders in this tab
    status: "READY",
    active: true,
    limit: 100,
  });

  const [bulkUpdate, { isLoading: isUpdating }] = useBulkUpdateOrdersMutation();

  const orders = ordersData?.data?.orders || [];

  // Group orders by Truck/Path
  const ordersByTruck = useMemo(() => {
    const groups = {};
    orders.forEach((order) => {
      const truckId = order.deliveryTruck?._id || "unassigned";
      if (!groups[truckId]) {
        groups[truckId] = {
          truck: order.deliveryTruck,
          orders: [],
          totalBulks: 0,
        };
      }
      groups[truckId].orders.push(order);
      // We assume each order has a 'bulks' count or just calculate based on items for now
      groups[truckId].totalBulks += order.items.reduce(
        (sum, item) => sum + item.quantity,
        0,
      );
    });
    return Object.values(groups);
  }, [orders]);

  const handleLoadTruck = async (truckId, orderIds) => {
    // Only load orders that are actually READY
    const readyOrderIds = orders
      .filter((o) => orderIds.includes(o._id) && o.status === "READY")
      .map((o) => o._id);

    if (readyOrderIds.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Sin Pedidos Listos",
        text: "No hay pedidos en estado 'LISTO' para cargar en este vehículo.",
        background: "#0a0a0a",
        color: "#fff",
      });
      return;
    }

    try {
      await bulkUpdate({
        ids: readyOrderIds,
        // Transitions to SHIPPED / ON_ROUTE
        status: "SHIPPED",
        logisticStatus: "ON_ROUTE",
      }).unwrap();

      Swal.fire({
        icon: "success",
        title: "Carga Finalizada",
        text: `Se han cargado ${readyOrderIds.length} órdenes al vehículo.`,
        timer: 1500,
        showConfirmButton: false,
        background: "#0a0a0a",
        color: "#fff",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo finalizar la carga",
        background: "#0a0a0a",
        color: "#fff",
      });
    }
  };

  const handleLoadSingle = async (orderId) => {
    try {
      await bulkUpdate({
        ids: [orderId],
        status: "SHIPPED",
        logisticStatus: "ON_ROUTE",
      }).unwrap();

      Swal.fire({
        icon: "success",
        title: "Orden Cargada",
        text: "La orden ha sido marcada como 'En Reparto'",
        timer: 1500,
        showConfirmButton: false,
        background: "#0a0a0a",
        color: "#fff",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo procesar la carga",
        background: "#0a0a0a",
        color: "#fff",
      });
    }
  };

  if (isLoading) return <DRLoading />;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">
          Cola de <span className="text-[#dba100]">Carga</span>
        </h2>
        <p className="text-zinc-500 text-xs md:text-sm font-medium">
          Pedidos compartimentados por vehículo listos para el transporte
        </p>
      </div>

      <div className="space-y-6">
        {ordersByTruck.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center justify-center bg-zinc-900/20 rounded-3xl border border-dashed border-zinc-800">
            <Truck className="w-12 h-12 text-zinc-800 mb-4" />
            <p className="text-zinc-600 font-black uppercase tracking-widest text-sm">
              No hay movimientos de carga pendientes
            </p>
          </div>
        ) : (
          ordersByTruck.map((group) => (
            <div key={group.truck?._id || "unassigned"} className="space-y-4">
              {/* Truck Header Card */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#0a0a0a] border border-zinc-900 rounded-2xl p-4 md:p-6 gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#dba100] flex items-center justify-center shadow-lg shadow-[#dba100]/10">
                    <Truck className="w-6 h-6 text-black" />
                  </div>
                  <div>
                    <h3 className="text-base md:text-lg font-black text-white uppercase tracking-tight">
                      {group.truck
                        ? `${group.truck.user?.name} ${group.truck.user?.lastName}`
                        : "Sin Repartidor Asignado"}
                    </h3>
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
                      {group.orders.length} pedidos • {group.totalBulks} bultos
                      totales
                    </p>
                  </div>
                </div>

                {group.truck && (
                  <Button
                    onClick={() =>
                      handleLoadTruck(
                        group.truck._id,
                        group.orders.map((o) => o._id),
                      )
                    }
                    disabled={
                      isUpdating ||
                      !group.orders.some((o) => o.status === "READY")
                    }
                    className="w-full md:w-auto bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black uppercase tracking-widest text-[10px] h-10 md:h-11 px-6 rounded-xl transition-all disabled:opacity-30"
                  >
                    <Box className="w-4 h-4 mr-2" /> Cargar Listos
                  </Button>
                )}
              </div>

              {/* Orders List in this Truck */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {group.orders.map((order) => (
                  <Card
                    key={order._id}
                    className={cn(
                      "bg-[#0f0f10]/50 border-zinc-900 transition-all",
                      order.status === "PREPARING"
                        ? "border-blue-500/20"
                        : "hover:border-zinc-800",
                    )}
                  >
                    <CardContent className="p-4 flex flex-col gap-4">
                      <div className="flex justify-between items-start gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-[10px] font-black text-[#dba100] uppercase tracking-widest">
                              {order.code}
                            </p>
                            <Badge className="text-[7px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border-emerald-500/10">
                              Listo
                            </Badge>
                          </div>
                          <h4 className="text-xs font-bold text-white truncate max-w-[150px]">
                            {order.business?.legalName || order.customer?.name}
                          </h4>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge
                              variant="outline"
                              className="text-[8px] border-zinc-800 text-zinc-600 px-1 font-black uppercase"
                            >
                              {order.business?.deliveryZone?.name || "Sin Zona"}
                            </Badge>
                            <span className="text-[10px] font-black text-zinc-400">
                              {order.items.reduce((s, i) => s + i.quantity, 0)}{" "}
                              bultos
                            </span>
                          </div>
                        </div>

                        {order.status === "READY" && (
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => handleLoadSingle(order._id)}
                            disabled={isUpdating}
                            className="h-9 w-9 border-zinc-800 text-[#dba100] hover:bg-[#dba100] hover:text-black transition-all rounded-lg shrink-0"
                          >
                            <Truck className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}
