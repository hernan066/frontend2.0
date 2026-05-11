import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Truck,
  Package,
  CheckCircle2,
  Box,
  ClipboardCheck,
  ArrowRight,
  Printer,
  Search,
  ArrowLeft,
} from "lucide-react";

import { useGetOrdersQuery, useBulkUpdateOrdersMutation } from "@/api/salesApi";
import { useGetDeliveryTrucksQuery } from "@/api/deliveryTruckApi";
import { DRLoading } from "@/components/DRLoading";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import Swal from "sweetalert2";
import { cn } from "@/lib/utils";

export default function WarehousePicking() {
  const navigate = useNavigate();
  const [selectedTruckId, setSelectedTruckId] = useState(null);

  // Fetch Data: Orders in PREPARING
  const { data: ordersData, isLoading: isLoadingOrders } = useGetOrdersQuery({
    limit: 1000,
    status: "PREPARING",
    active: true,
  });

  const { data: trucksData, isLoading: isLoadingTrucks } =
    useGetDeliveryTrucksQuery();
  const [bulkUpdate, { isLoading: isUpdating }] = useBulkUpdateOrdersMutation();

  const trucks = trucksData?.data?.deliveryTrucks || [];
  const allOrders = ordersData?.data?.orders || [];

  // Filter orders by truck
  const truckOrders = useMemo(() => {
    if (!selectedTruckId) return [];
    return allOrders.filter((o) => o.deliveryTruck?._id === selectedTruckId);
  }, [allOrders, selectedTruckId]);

  // Consolidated Picking List Logic
  const pickingList = useMemo(() => {
    const list = {};
    truckOrders.forEach((order) => {
      order.items.forEach((item) => {
        const productId = item.product?._id || item.product; // Handle populated or id
        if (!list[productId]) {
          list[productId] = {
            id: productId,
            name: item.name || item.product?.name || "Producto sin nombre",
            quantity: 0,
            unit: item.product?.unit || "u",
          };
        }
        list[productId].quantity += item.quantity;
      });
    });
    return Object.values(list);
  }, [truckOrders]);

  const handleFinishPicking = async () => {
    if (truckOrders.length === 0) return;

    try {
      const orderIds = truckOrders.map((o) => o._id);

      await bulkUpdate({
        ids: orderIds,
        status: "READY",
      }).unwrap();

      Swal.fire({
        icon: "success",
        title: "Picking Finalizado",
        text: `Se han marcado ${orderIds.length} órdenes como LISTAS para carga.`,
        timer: 2000,
        showConfirmButton: false,
        background: "#0a0a0a",
        color: "#fff",
      });
      // Deselect truck or just refresh
      setSelectedTruckId(null);
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo finalizar el picking.",
      });
    }
  };

  if (isLoadingOrders || isLoadingTrucks) return <DRLoading />;

  return (
    <div className="h-screen flex flex-col bg-black overflow-hidden">
      {/* Header */}
      <div className="h-16 border-b border-zinc-800 bg-zinc-950 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/ventas/ordenes")}
            className="text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-2">
              <Package className="w-5 h-5 text-[#dba100]" /> Centro de
              Preparación (Picking)
            </h1>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
              Separación de mercadería por ruta
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar: Truck Selection */}
        <div className="w-80 bg-zinc-950 border-r border-zinc-800 flex flex-col">
          <div className="p-4 border-b border-zinc-900">
            <h2 className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-3">
              Rutas en Preparación
            </h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
              <Input
                placeholder="Buscar patente o chofer..."
                className="pl-9 bg-zinc-900 border-zinc-800 text-xs h-9 rounded-lg"
              />
            </div>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-2">
              {trucks.map((truck) => {
                // Count orders in PREPARING for this truck
                const count = allOrders.filter(
                  (o) => o.deliveryTruck?._id === truck._id,
                ).length;

                if (count === 0 && selectedTruckId !== truck._id) return null; // Hide trucks with no work? Or show all? User usually wants to see pending work.

                return (
                  <button
                    key={truck._id}
                    onClick={() => setSelectedTruckId(truck._id)}
                    className={cn(
                      "w-full p-3 rounded-xl border text-left transition-all group relative overflow-hidden",
                      selectedTruckId === truck._id
                        ? "bg-[#dba100]/10 border-[#dba100] ring-1 ring-[#dba100]/50"
                        : "bg-zinc-900/50 border-zinc-800 hover:border-zinc-700",
                    )}
                  >
                    <div className="flex justify-between items-start z-10 relative">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center border",
                            selectedTruckId === truck._id
                              ? "bg-[#dba100] border-[#dba100] text-black"
                              : "bg-zinc-950 border-zinc-800 text-zinc-500",
                          )}
                        >
                          <Truck className="w-4 h-4" />
                        </div>
                        <div>
                          <p
                            className={cn(
                              "text-xs font-bold uppercase",
                              selectedTruckId === truck._id
                                ? "text-[#dba100]"
                                : "text-zinc-300",
                            )}
                          >
                            {truck.user?.name}
                          </p>
                          <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">
                            {truck.patent}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px]",
                          count > 0
                            ? "bg-purple-500/10 text-purple-500 border-purple-500/20"
                            : "text-zinc-600 border-zinc-800",
                        )}
                      >
                        {count} Ptes
                      </Badge>
                    </div>
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        {/* Main Area */}
        <div className="flex-1 flex flex-col bg-zinc-900/50">
          {!selectedTruckId ? (
            <div className="flex-1 flex flex-col items-center justify-center text-zinc-600">
              <Package className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-sm font-bold uppercase tracking-widest">
                Seleccione una ruta para ver su picking list
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              {/* Picking List */}
              <div className="w-full flex-1 bg-zinc-900 border-r border-zinc-800 flex flex-col">
                <div className="p-4 border-b border-zinc-800 bg-zinc-900/50 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                      <ClipboardCheck className="w-4 h-4 text-[#dba100]" />{" "}
                      Picking List Consolidado
                    </h3>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase">
                      Total a separar para {truckOrders.length} órdenes
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9 border-zinc-700 text-zinc-400 hover:text-white"
                    >
                      <Printer className="w-4 h-4 mr-2" /> Imprimir
                    </Button>
                    <Button
                      onClick={handleFinishPicking}
                      disabled={isUpdating}
                      className="bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black uppercase tracking-widest text-xs h-9"
                    >
                      {isUpdating
                        ? "Procesando..."
                        : "Terminar Picking & Mover a Carga"}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
                <ScrollArea className="flex-1 p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {pickingList.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between items-center p-4 bg-black/40 rounded-xl border border-zinc-800/50 hover:border-[#dba100]/30 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center font-black text-zinc-500 text-xs">
                            {item.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <span className="text-sm font-bold text-zinc-200 block">
                              {item.name}
                            </span>
                            <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">
                              SKU: {item.id.slice(-6).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <Badge className="bg-[#dba100] text-black font-mono font-bold text-lg px-3 py-1">
                          {item.quantity}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
