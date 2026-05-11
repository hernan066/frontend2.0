import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Truck,
  MapPin,
  Phone,
  CheckCircle2,
  XCircle,
  Navigation,
  MoreVertical,
  Package,
  ArrowLeft,
  Search,
} from "lucide-react";
import { io } from "socket.io-client";
import { useGetMeQuery } from "@/api/authApi";
import { useGetOrdersQuery, useUpdateOrderMutation } from "@/api/salesApi";
import { useGetDeliveryTrucksQuery } from "@/api/deliveryTruckApi";
import { DRLoading } from "@/components/DRLoading";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import Swal from "sweetalert2";
import { cn } from "@/lib/utils";

export default function DriverRoute() {
  const navigate = useNavigate();
  // In a real app, this would come from Auth. For now, simulating "Login as Driver"
  const [selectedTruckId, setSelectedTruckId] = useState(
    localStorage.getItem("driver_truck_id") || null,
  );

  const { data: meData } = useGetMeQuery();

  // Socket Connection & Location Tracking
  useEffect(() => {
    if (!selectedTruckId || !meData?.superUser) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    // Connect to specific namespace
    const socketUrl = import.meta.env.VITE_APP_API_URL
      ? `${import.meta.env.VITE_APP_API_URL.replace("/api", "")}/orders/delivery`
      : "http://localhost:3040/orders/delivery";

    const socket = io(socketUrl, {
      query: { "x-token": token },
      transports: ["websocket"],
    });

    let watchId;

    const startTracking = () => {
      if ("geolocation" in navigator) {
        watchId = navigator.geolocation.watchPosition(
          (position) => {
            const { latitude, longitude } = position.coords;

            // Emit position to server
            socket.emit("position", {
              lat: latitude,
              lng: longitude,
              truckId: selectedTruckId,
              superUser: meData.superUser, // Send verify ID
            });
          },
          (error) => {
            console.error("Error getting location:", error);
          },
          {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 5000,
          },
        );
      }
    };

    socket.on("connect", () => {
      console.log("Connected to delivery socket");
      startTracking();
    });

    return () => {
      socket.disconnect();
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [selectedTruckId, meData]);

  const { data: trucksData, isLoading: isLoadingTrucks } =
    useGetDeliveryTrucksQuery();

  // Fetch only ACTIVE ORDERS for this truck
  // logisticStatus should ideally be ON_ROUTE, but we fetch all active assigned to handle edge cases
  const {
    data: ordersData,
    isLoading: isLoadingOrders,
    refetch,
  } = useGetOrdersQuery(
    {
      limit: 100,
      active: true,
      delivery: selectedTruckId, // Backend supports filtering by deliveryTruck ID
    },
    { skip: !selectedTruckId, pollingInterval: 30000 }, // Poll every 30s for updates
  );

  const [updateOrder, { isLoading: isUpdating }] = useUpdateOrderMutation();

  const trucks = trucksData?.data?.deliveryTrucks || [];
  // Filter locally just to be safe and specific about status
  const myRoute =
    ordersData?.data?.orders?.filter(
      (o) =>
        o.logisticStatus === "ON_ROUTE" ||
        o.logisticStatus === "ASSIGNED" ||
        o.status === "LOADED",
    ) || [];

  const handleSelectTruck = (truckId) => {
    setSelectedTruckId(truckId);
    localStorage.setItem("driver_truck_id", truckId);
  };

  const handleLogout = () => {
    setSelectedTruckId(null);
    localStorage.removeItem("driver_truck_id");
  };

  const handleDeliveryAction = async (orderId, action) => {
    // action: 'DELIVERED' or 'FAILED'
    try {
      const statusUpdate =
        action === "DELIVERED"
          ? {
              status: "COMPLETED",
              logisticStatus: "DELIVERED",
              paid: true, // Assuming COD or confirming payment on delivery. Adjustable.
            }
          : {
              logisticStatus: "FAILED",
            };

      await updateOrder({ id: orderId, ...statusUpdate }).unwrap();

      Swal.fire({
        icon: "success",
        title: action === "DELIVERED" ? "¡Entregado!" : "Registrado",
        text:
          action === "DELIVERED"
            ? "Entrega completada correctamente."
            : "Se ha registrado el problema.",
        timer: 1500,
        showConfirmButton: false,
        toast: true,
        position: "top-end",
      });
      refetch();
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo actualizar el estado",
      });
    }
  };

  const openMap = (lat, lng) => {
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
      "_blank",
    );
  };

  if (isLoadingTrucks) return <DRLoading />;

  // ------------------------------------------------------------------
  // VIEW 1: TRUCK SELECTION (LOGIN)
  // ------------------------------------------------------------------
  if (!selectedTruckId) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col p-6 animate-in fade-in zoom-in duration-500">
        <div className="flex-1 flex flex-col justify-center items-center text-center space-y-8">
          <div className="w-24 h-24 bg-[#dba100] rounded-3xl flex items-center justify-center shadow-lg shadow-[#dba100]/20 mb-6 mx-auto">
            <Truck className="w-12 h-12 text-black" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white uppercase tracking-tighter">
              Modo Conductores
            </h1>
            <p className="text-zinc-500 font-medium mt-2">
              Selecciona tu unidad para comenzar el recorrido.
            </p>
          </div>

          <div className="w-full max-w-sm space-y-3">
            {trucks.map((truck) => (
              <button
                key={truck._id}
                onClick={() => handleSelectTruck(truck._id)}
                className="w-full p-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-2xl flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center font-black text-zinc-500 group-hover:text-white group-hover:bg-zinc-700">
                    {truck.patent.slice(0, 2)}
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-white">
                      {truck.user?.name || "Sin Chofér"}
                    </p>
                    <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">
                      {truck.patent}
                    </p>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className="border-zinc-700 text-zinc-500"
                >
                  Seleccionar
                </Badge>
              </button>
            ))}
          </div>
        </div>
        <p className="text-center text-[10px] text-zinc-700 font-bold uppercase tracking-widest">
          Logistics App v2.0
        </p>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // VIEW 2: ROUTE LIST (DASHBOARD)
  // ------------------------------------------------------------------
  if (isLoadingOrders) return <DRLoading />;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Mobile Header */}
      <div className="bg-zinc-950 p-4 pb-6 rounded-b-[2rem] border-b border-zinc-900 shadow-2xl sticky top-0 z-10">
        <div className="flex justify-between items-center mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/ventas/ordenes")}
          >
            <ArrowLeft className="w-5 h-5 text-zinc-400" />
          </Button>
          <div className="text-center">
            <h2 className="text-xs font-black text-[#dba100] uppercase tracking-widest">
              En Ruta
            </h2>
            <p className="text-lg font-bold">
              {trucks.find((t) => t._id === selectedTruckId)?.user?.name}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-500 border border-zinc-700">
              {trucks
                .find((t) => t._id === selectedTruckId)
                ?.patent.slice(0, 2)}
            </div>
          </Button>
        </div>

        {/* Stats Card */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-zinc-900/50 rounded-2xl p-3 text-center border border-zinc-800">
            <p className="text-2xl font-black text-white">{myRoute.length}</p>
            <p className="text-[9px] text-zinc-500 uppercase font-black tracking-widest">
              Pendientes
            </p>
          </div>
          <div className="bg-emerald-500/10 rounded-2xl p-3 text-center border border-emerald-500/20">
            <p className="text-2xl font-black text-emerald-500">
              {ordersData?.data?.orders?.filter(
                (o) => o.logisticStatus === "DELIVERED",
              ).length || 0}
            </p>
            <p className="text-[9px] text-emerald-500/70 uppercase font-black tracking-widest">
              Entregados
            </p>
          </div>
          <div className="bg-zinc-900/50 rounded-2xl p-3 text-center border border-zinc-800">
            <p className="text-2xl font-black text-zinc-500">
              {ordersData?.data?.orders?.length || 0}
            </p>
            <p className="text-[9px] text-zinc-500 uppercase font-black tracking-widest">
              Total
            </p>
          </div>
        </div>
      </div>

      {/* List */}
      <ScrollArea className="flex-1 p-4 space-y-4">
        {myRoute.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-600">
            <CheckCircle2 className="w-16 h-16 mb-4 opacity-20" />
            <p className="font-bold">¡Todo listo por hoy!</p>
            <p className="text-xs">No tienes entregas pendientes.</p>
          </div>
        ) : (
          myRoute.map((order, index) => (
            <div
              key={order._id}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 mb-4 shadow-lg relative overflow-hidden group"
            >
              {/* Index Badge */}
              <div className="absolute top-0 right-0 bg-zinc-800 px-4 py-2 rounded-bl-2xl text-xs font-black text-zinc-500 border-l border-b border-zinc-700">
                #{index + 1}
              </div>

              <div className="mb-4">
                <h3 className="text-xl font-bold text-white leading-tight mb-1">
                  {order.business?.legalName || order.customer?.name}
                </h3>
                <div className="flex items-start gap-2 text-zinc-400 text-sm">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#dba100]" />
                  <p>
                    {order.business?.address
                      ? `${order.business.address}, ${order.business.city || ""}`
                      : "Dirección no especificada"}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <Button
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded-xl h-12 font-bold"
                  onClick={() => {
                    const lat = order.business?.location?.lat;
                    const lng = order.business?.location?.lng;

                    if (lat && lng) {
                      openMap(lat, lng);
                    } else {
                      Swal.fire("Info", "Sin coordenadas GPS", "info");
                    }
                  }}
                >
                  <Navigation className="w-4 h-4 mr-2" /> IR AHORA
                </Button>
                <Button
                  variant="outline"
                  className="w-full border-zinc-700 hover:bg-zinc-800 text-white rounded-xl h-12 font-bold"
                  onClick={() =>
                    order.company?.phone &&
                    window.open(`tel:${order.company.phone}`)
                  }
                >
                  <Phone className="w-4 h-4 mr-2" /> LLAMAR
                </Button>
              </div>

              {/* Swipe/Drawer for Delivery */}
              <Drawer>
                <DrawerTrigger asChild>
                  <Button className="w-full bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black uppercase tracking-widest h-14 rounded-2xl text-sm">
                    <CheckCircle2 className="w-5 h-5 mr-2" /> Confirmar Entrega
                  </Button>
                </DrawerTrigger>
                <DrawerContent className="bg-zinc-950 border-t border-zinc-800 text-white">
                  <DrawerHeader>
                    <DrawerTitle className="text-center text-xl font-black">
                      Confirmar Entrega
                    </DrawerTitle>
                    <DrawerDescription className="text-center text-zinc-500">
                      ¿El pedido #{order.code} fue entregado exitosamente?
                    </DrawerDescription>
                  </DrawerHeader>
                  <div className="p-4 space-y-4">
                    <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800">
                      <div className="flex justify-between items-center text-sm mb-2">
                        <span className="text-zinc-400">Total a cobrar:</span>
                        <span className="text-xl font-black text-emerald-500 font-mono">
                          ${order.totals.amount.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-500">Método de pago:</span>
                        <Badge variant="outline" className="border-zinc-700">
                          {order.paymentMethod || "Efectivo"}
                        </Badge>
                      </div>
                    </div>

                    <Button
                      className="w-full h-14 bg-emerald-500 hover:bg-emerald-600 text-black font-black uppercase text-lg rounded-2xl"
                      onClick={() =>
                        handleDeliveryAction(order._id, "DELIVERED")
                      }
                    >
                      ¡ENTREGADO!
                    </Button>
                    <Button
                      variant="ghost"
                      className="w-full text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 font-bold"
                      onClick={() => handleDeliveryAction(order._id, "FAILED")}
                    >
                      NO SE PUDO ENTREGAR
                    </Button>
                  </div>
                  <DrawerFooter>
                    <DrawerClose>
                      <Button
                        variant="outline"
                        className="w-full border-zinc-800 text-zinc-400"
                      >
                        Cancelar
                      </Button>
                    </DrawerClose>
                  </DrawerFooter>
                </DrawerContent>
              </Drawer>
            </div>
          ))
        )}
      </ScrollArea>
    </div>
  );
}
