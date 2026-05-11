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
  AlertCircle,
  LayoutList,
  ArrowLeft,
} from "lucide-react";

import { useGetOrdersQuery, useBulkUpdateOrdersMutation } from "@/api/salesApi";
import { useGetDeliveryTrucksQuery } from "@/api/deliveryTruckApi";
import { DRLoading } from "@/components/DRLoading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatPrice } from "@/utils/formaPrice";
import Swal from "sweetalert2";
import { cn } from "@/lib/utils";

export default function WarehouseLoading() {
  const navigate = useNavigate();
  const [selectedTruckId, setSelectedTruckId] = useState(null);
  const [checkedOrders, setCheckedOrders] = useState({});

  // Fetch Data
  const { data: ordersData, isLoading: isLoadingOrders } = useGetOrdersQuery({
    limit: 1000,
    status: "CONFIRMED", // Only confirmed orders are ready for loading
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
    return allOrders.filter(
      (o) =>
        o.deliveryTruck?._id === selectedTruckId &&
        o.logisticStatus === "ASSIGNED",
    );
  }, [allOrders, selectedTruckId]);

  // Consolidated Picking List Logic
  const pickingList = useMemo(() => {
    const list = {};
    truckOrders.forEach((order) => {
      order.items.forEach((item) => {
        if (!list[item.product._id]) {
          list[item.product._id] = {
            id: item.product._id,
            name: item.name || item.product.name,
            quantity: 0,
            unit: "u", // Assuming unit, can be dynamic
          };
        }
        list[item.product._id].quantity += item.quantity;
      });
    });
    return Object.values(list);
  }, [truckOrders]);

  const toggleOrderCheck = (orderId) => {
    setCheckedOrders((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const handleFinalizeLoad = async () => {
    const ordersToLoad = truckOrders
      .filter((o) => checkedOrders[o._id])
      .map((o) => o._id);

    if (ordersToLoad.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Selección Vacía",
        text: "Debes marcar al menos una orden como verificada.",
      });
      return;
    }

    try {
      await bulkUpdate({
        ids: ordersToLoad,
        status: "LOADED", // Updates main status
        logisticStatus: "ON_ROUTE", // Updates logistic status to ON_ROUTE immediately per plan? Or just LOADED? Plan said LOADED. Flow said LOADED -> ON_ROUTE. Let's do LOADED first. Actually Manager assigns -> ASSIGNED. Warehouse loads -> LOADED. Driver starts -> ON_ROUTE.
        // Wait, plan said "Finalize Load" -> Transitions to LOADED + ON_ROUTE.
        // Use "LOADED" for status and "ON_ROUTE" for logisticStatus effectively handing off to driver?
        // Or keep logisticStatus as "ASSIGNED" until driver accepts?
        // Let's set logisticStatus to 'ON_ROUTE' implying it's ready to go / on the truck.
        logisticStatus: "ON_ROUTE",
      }).unwrap();

      Swal.fire({
        icon: "success",
        title: "Carga Finalizada",
        text: `${ordersToLoad.length} órdenes cargadas y listas para reparto.`,
        timer: 2000,
        showConfirmButton: false,
        background: "#0a0a0a",
        color: "#fff",
      });
      setCheckedOrders({});
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo finalizar la carga.",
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
              <Box className="w-5 h-5 text-[#dba100]" /> Centro de Carga
              (Picking)
            </h1>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
              Preparación y Consolidación de Mercadería
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar: Truck Selection */}
        <div className="w-80 bg-zinc-950 border-r border-zinc-800 flex flex-col">
          <div className="p-4 border-b border-zinc-900">
            <h2 className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-3">
              Seleccionar Camión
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
                // Count assigned orders for this truck
                const count = allOrders.filter(
                  (o) =>
                    o.deliveryTruck?._id === truck._id &&
                    o.logisticStatus === "ASSIGNED",
                ).length;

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
                            ? "bg-blue-500/10 text-blue-500 border-blue-500/20"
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
              <Truck className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-sm font-bold uppercase tracking-widest">
                Seleccione un camión para comenzar la carga
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              {/* Picking List (Consolidated) */}
              <div className="w-full md:w-1/3 bg-zinc-900 border-r border-zinc-800 flex flex-col">
                <div className="p-4 border-b border-zinc-800 bg-zinc-900/50 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                      <ClipboardCheck className="w-4 h-4 text-[#dba100]" />{" "}
                      Picking List
                    </h3>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase">
                      Consolidado Total
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-zinc-500 hover:text-white"
                  >
                    <Printer className="w-4 h-4" />
                  </Button>
                </div>
                <ScrollArea className="flex-1 p-4">
                  {pickingList.length === 0 ? (
                    <div className="text-center py-10 text-zinc-600 text-xs uppercase font-bold">
                      Sin productos para preparar
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {pickingList.map((item) => (
                        <div
                          key={item.id}
                          className="flex justify-between items-center p-3 bg-black/20 rounded-lg border border-zinc-800/50"
                        >
                          <span className="text-xs font-medium text-zinc-300">
                            {item.name}
                          </span>
                          <Badge className="bg-zinc-800 text-white font-mono font-bold border-zinc-700">
                            {item.quantity} u
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </div>

              {/* Order Checklist */}
              <div className="flex-1 flex flex-col bg-black/20">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                      <Package className="w-4 h-4 text-blue-500" /> Órdenes (
                      {truckOrders.length})
                    </h3>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase">
                      Verificar carga individual
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xl font-black text-white">
                        {Object.values(checkedOrders).filter(Boolean).length}{" "}
                        <span className="text-zinc-600 text-sm">
                          / {truckOrders.length}
                        </span>
                      </p>
                    </div>
                    <Button
                      onClick={handleFinalizeLoad}
                      disabled={
                        isUpdating ||
                        Object.values(checkedOrders).filter(Boolean).length ===
                          0
                      }
                      className="bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black uppercase tracking-widest text-xs h-10 px-6 rounded-xl"
                    >
                      {isUpdating ? "Procesando..." : "Finalizar Carga"}{" "}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>

                <ScrollArea className="flex-1 p-4">
                  <div className="grid grid-cols-1 gap-3">
                    {truckOrders.length === 0 ? (
                      <div className="text-center py-20 text-zinc-600">
                        <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
                        <p className="text-xs font-bold uppercase">
                          Camión sin órdenes asignadas
                        </p>
                      </div>
                    ) : (
                      truckOrders.map((order) => (
                        <div
                          key={order._id}
                          onClick={() => toggleOrderCheck(order._id)}
                          className={cn(
                            "p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between group",
                            checkedOrders[order._id]
                              ? "bg-emerald-500/10 border-emerald-500/50"
                              : "bg-zinc-900 border-zinc-800 hover:border-zinc-700",
                          )}
                        >
                          <div className="flex items-center gap-4">
                            <div
                              className={cn(
                                "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                                checkedOrders[order._id]
                                  ? "bg-emerald-500 border-emerald-500"
                                  : "border-zinc-600 group-hover:border-zinc-400",
                              )}
                            >
                              {checkedOrders[order._id] && (
                                <CheckCircle2 className="w-4 h-4 text-black" />
                              )}
                            </div>
                            <div>
                              <h4
                                className={cn(
                                  "text-sm font-bold",
                                  checkedOrders[order._id]
                                    ? "text-emerald-500"
                                    : "text-white",
                                )}
                              >
                                Order #{order.code}
                              </h4>
                              <p className="text-[10px] text-zinc-500 uppercase font-black">
                                {order.business?.legalName ||
                                  order.customer?.name}{" "}
                                • {order.items.length} Items
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <ArrowRight
                              className={cn(
                                "w-5 h-5 transition-transform",
                                checkedOrders[order._id]
                                  ? "text-emerald-500"
                                  : "text-zinc-700 group-hover:text-zinc-500 group-hover:translate-x-1",
                              )}
                            />
                          </div>
                        </div>
                      ))
                    )}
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
