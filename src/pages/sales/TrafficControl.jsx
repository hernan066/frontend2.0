import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GoogleMap,
  useLoadScript,
  Marker,
  Polygon,
  InfoWindow,
} from "@react-google-maps/api";
import {
  Truck,
  Map as MapIcon,
  Navigation,
  Search,
  CheckCircle2,
  Package,
  MapPin,
  Clock,
  ArrowRight,
  Filter,
  ArrowLeft,
} from "lucide-react";
import { io } from "socket.io-client";

import {
  useGetOrdersQuery,
  useAssignOrderDeliveryMutation,
} from "@/api/salesApi";
import { useGetDeliveryZonesQuery } from "@/api/deliveryZoneApi";
import { useGetDeliveryTrucksQuery } from "@/api/deliveryTruckApi";
import { useGetMeQuery } from "@/api/authApi";
import { DRLoading } from "@/components/DRLoading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/utils/formaPrice";
import Swal from "sweetalert2";

// Map Styles (Dark Mode)
const mapContainerStyle = {
  width: "100%",
  height: "100%",
  borderRadius: "1rem",
};

const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
  {
    featureType: "poi",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "transit",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#38414e" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#212a37" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#9ca5b3" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#746855" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#1f2835" }],
  },
  {
    featureType: "road.highway",
    elementType: "labels.text.fill",
    stylers: [{ color: "#f3d19c" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#17263c" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#515c6d" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#17263c" }],
  },
];

export default function TrafficControl() {
  const navigate = useNavigate();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [center, setCenter] = useState({ lat: -34.6037, lng: -58.3816 }); // Default
  const [truckLocations, setTruckLocations] = useState({});
  const [map, setMap] = useState(null);

  const onMapLoad = useCallback((map) => {
    setMap(map);
  }, []);

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_APP_MAP_API_KEY,
    libraries: ["places"],
  });

  // Fetch Data
  const { data: meData } = useGetMeQuery();

  const { data: ordersData, isLoading: isLoadingOrders } = useGetOrdersQuery({
    limit: 1000,
    // Remove specific status to get COMPLETED (Delivered) ones too.
    // We will filter in the useMemo.
    active: true,
  });

  const { data: zonesData } = useGetDeliveryZonesQuery();
  const { data: trucksData } = useGetDeliveryTrucksQuery();
  const [assignDelivery] = useAssignOrderDeliveryMutation();

  // Set Center from SuperUser Data
  useEffect(() => {
    if (meData?.superUserData?.lat && meData?.superUserData?.lng) {
      setCenter({
        lat: meData.superUserData.lat,
        lng: meData.superUserData.lng,
      });
    }
  }, [meData]);

  // Socket Connection for Truck Locations
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const socketUrl = import.meta.env.VITE_APP_API_URL
      ? `${import.meta.env.VITE_APP_API_URL.replace("/api", "")}/orders/delivery`
      : "http://localhost:3040/orders/delivery";

    const socket = io(socketUrl, {
      query: { "x-token": token },
      transports: ["websocket"],
    });

    socket.on("delivery", (data) => {
      // data: { lat, lng, truckId, superUser ... }
      if (data.truckId && data.lat && data.lng) {
        setTruckLocations((prev) => ({
          ...prev,
          [data.truckId]: {
            lat: data.lat,
            lng: data.lng,
            timestamp: Date.now(),
          },
        }));
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const orders = useMemo(
    () =>
      ordersData?.data?.orders?.filter((o) => {
        const validStatus =
          o.status === "CONFIRMED" || o.status === "COMPLETED";
        const validLogistic =
          o.logisticStatus === "UNASSIGNED" ||
          o.logisticStatus === "ASSIGNED" ||
          o.logisticStatus === "ON_ROUTE" ||
          o.logisticStatus === "PICKED_UP" ||
          o.logisticStatus === "DELIVERED";

        return o.orderType === "DELIVERY" && validStatus && validLogistic;
      }) || [],
    [ordersData],
  );

  const zones = zonesData?.data?.deliveryZones || [];
  const trucks = trucksData?.data?.deliveryTrucks || [];

  // Auto Fit Bounds
  useEffect(() => {
    if (!map || (!orders.length && Object.keys(truckLocations).length === 0))
      return;

    // Use a timeout to ensure map is ready and data is loaded.
    const bounds = new window.google.maps.LatLngBounds();
    let hasPoints = false;

    // Add Orders
    orders.forEach((order) => {
      const lat = parseFloat(order.business?.location?.lat);
      const lng = parseFloat(order.business?.location?.lng);
      if (!isNaN(lat) && !isNaN(lng)) {
        bounds.extend({ lat, lng });
        hasPoints = true;
      }
    });

    // Add Trucks
    Object.values(truckLocations).forEach((loc) => {
      if (loc.lat && loc.lng) {
        bounds.extend({ lat: loc.lat, lng: loc.lng });
        hasPoints = true;
      }
    });

    // Add Base (if no other points, center on base)
    if (hasPoints) {
      // Optional: Add some padding by not fitting too tight?
      // Google Maps handles padding in fitBounds, but we can just call it.
      map.fitBounds(bounds);
    } else if (center.lat && center.lng) {
      map.panTo(center);
      map.setZoom(13);
    }
  }, [map, orders, truckLocations]); // Removed 'center' to avoid re-centering on every user update if only they move the map manually? No, we want to re-fit when data changes.

  // Helper to parse zone limits for Polygon
  const getZonePath = (zone) => {
    if (!zone.mapLimits || zone.mapLimits.length === 0) return [];
    return zone.mapLimits.map((l) => ({ lat: l.lat, lng: l.lng }));
  };

  const handleAssign = async (orderId, truckId) => {
    try {
      await assignDelivery({ id: orderId, deliveryTruckId: truckId }).unwrap();
      Swal.fire({
        title: "Asignado",
        text: "Orden asignada al camión correctamente",
        icon: "success",
        toast: true,
        position: "top-end",
        timer: 2000,
        showConfirmButton: false,
        background: "#0a0a0a",
        color: "#fff",
      });
      setSelectedOrder(null); // Close info window
    } catch (err) {
      console.error(err);
      Swal.fire({
        title: "Error",
        text: "No se pudo asignar la orden",
        icon: "error",
      });
    }
  };

  if (!isLoaded || isLoadingOrders) return <DRLoading />;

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
              <MapIcon className="w-5 h-5 text-[#dba100]" /> Control de Tráfico
            </h1>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
              {orders.length} Pedidos Activos • {trucks.length} Camiones Activos
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="border-zinc-800 text-zinc-400 font-bold text-xs uppercase hover:text-white"
          >
            <Filter className="w-4 h-4 mr-2" /> Filtros
          </Button>
        </div>
      </div>

      {/* Main Content: Map + Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Map Area */}
        <div className="flex-1 relative bg-zinc-900">
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            zoom={13}
            center={center}
            options={{
              styles: darkMapStyle,
              disableDefaultUI: true,
              zoomControl: true,
            }}
            onLoad={onMapLoad}
          >
            {/* Center Marker (Depósito/Base) */}
            <Marker
              position={center}
              icon={{
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: 10,
                fillColor: "#ffffff",
                fillOpacity: 1,
                strokeColor: "#000",
                strokeWeight: 2,
              }}
              label={{
                text: "🏠",
                className: "map-label",
                fontSize: "14px",
              }}
              title="Base Operativa"
            />

            {/* Draw Zones */}
            {zones.map((zone) => (
              <Polygon
                key={zone._id}
                paths={getZonePath(zone)}
                options={{
                  fillColor: zone.fillColor || "#dba100",
                  fillOpacity: 0.1,
                  strokeColor: zone.fillColor || "#dba100",
                  strokeOpacity: 0.8,
                  strokeWeight: 2,
                }}
              />
            ))}

            {/* Draw Trucks */}
            {trucks.map((truck) => {
              const loc = truckLocations[truck._id];
              if (!loc) return null;
              return (
                <Marker
                  key={truck._id}
                  position={{ lat: loc.lat, lng: loc.lng }}
                  icon={{
                    path: window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
                    scale: 6,
                    fillColor: "#00ff00",
                    fillOpacity: 1,
                    strokeColor: "#ffffff",
                    strokeWeight: 2,
                    rotation: 0,
                  }}
                  label={{
                    text: truck.user?.name || truck.patent,
                    className:
                      "bg-black text-white px-1 rounded text-[10px] whitespace-nowrap",
                    color: "white",
                    fontSize: "10px",
                  }}
                  onClick={() => setSelectedTruck(truck._id)}
                />
              );
            })}

            {/* Draw Orders */}
            {orders.map((order) => {
              const lat = order.business?.location?.lat;
              const lng = order.business?.location?.lng;

              if (!lat || !lng) return null;

              const isDelivered = order.logisticStatus === "DELIVERED";

              // Custom SVG Paths
              // Box for Active (approximate box shape)
              const boxPath = "M -10,-10 L 10,-10 L 10,10 L -10,10 Z";
              // Check/Circle for Delivered
              const checkPath = window.google.maps.SymbolPath.CIRCLE;

              return (
                <Marker
                  key={order._id}
                  position={{ lat, lng }}
                  onClick={() => setSelectedOrder(order)}
                  icon={{
                    path: isDelivered ? checkPath : boxPath,
                    scale: isDelivered ? 8 : 1, // Box path is raw coords, Circle is scalable symbol
                    fillColor: isDelivered ? "#10b981" : "#dba100", // Emerald-500 vs Gold
                    fillOpacity: 1,
                    strokeColor: "#000",
                    strokeWeight: 2,
                  }}
                  label={
                    isDelivered
                      ? {
                          text: "✔",
                          color: "white",
                          fontSize: "12px",
                          fontWeight: "bold",
                        }
                      : null
                  }
                />
              );
            })}

            {/* Info Window for Selected Order */}
            {selectedOrder && selectedOrder.business?.location?.lat && (
              <InfoWindow
                position={{
                  lat: selectedOrder.business.location.lat,
                  lng: selectedOrder.business.location.lng,
                }}
                onCloseClick={() => setSelectedOrder(null)}
              >
                <div className="p-2 min-w-[200px] text-black">
                  <h4 className="font-bold text-sm mb-1">
                    {selectedOrder.business?.legalName ||
                      selectedOrder.customer?.name}
                  </h4>
                  <p className="text-xs text-zinc-600 mb-2">
                    {selectedOrder.code} •{" "}
                    {formatPrice(selectedOrder.totals.amount)}
                  </p>
                  <p className="text-[10px] text-zinc-500 mb-3 block">
                    {selectedOrder.business?.address ||
                      "Dirección no disponible"}
                  </p>

                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-zinc-400">
                      Asignar a:
                    </p>
                    {trucks.map((truck) => (
                      <button
                        key={truck._id}
                        onClick={() =>
                          handleAssign(selectedOrder._id, truck._id)
                        }
                        className="w-full text-left px-2 py-1.5 text-xs bg-zinc-100 hover:bg-[#dba100] hover:text-black rounded transition-colors font-medium flex justify-between"
                      >
                        <span>{truck.user?.name}</span>
                        <span className="opacity-50 text-[10px]">
                          {truck.patent}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>

          {/* Unmapped Orders Warning Overlay */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {orders.filter((o) => !o.business?.location?.lat).length > 0 && (
              <Card className="bg-red-500/10 border-red-500/50 backdrop-blur-md w-64">
                <CardContent className="p-3 flex items-start gap-3">
                  <div className="p-2 bg-red-500/20 rounded-lg shrink-0">
                    <Navigation className="w-4 h-4 text-red-500" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-red-500 uppercase">
                      Sin Geolocalización
                    </h4>
                    <p className="text-[10px] text-red-200 mt-1">
                      {orders.filter((o) => !o.business?.location?.lat).length}{" "}
                      pedidos no tienen coordenadas.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Legend */}
            <Card className="bg-black/50 border-white/10 backdrop-blur-md w-48">
              <CardContent className="p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-white border border-black shadow-sm" />
                  <span className="text-[10px] font-bold text-white uppercase">
                    Base Operativa
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#dba100] border border-black shadow-sm" />
                  <span className="text-[10px] font-bold text-white uppercase">
                    Pedido Pendiente
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-[#dba100]/20 border border-[#dba100]" />
                  <span className="text-[10px] font-bold text-white uppercase">
                    Zonas de Reparto
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Sidebar: Trucks & Queues */}
        <div className="w-96 bg-zinc-950 border-l border-zinc-800 flex flex-col">
          <div className="p-4 border-b border-zinc-900 bg-zinc-950 z-10 shadow-lg">
            <h2 className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-3">
              Flota Disponible
            </h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
              <Input
                placeholder="Buscar chofer..."
                className="pl-9 bg-zinc-900 border-zinc-800 text-xs h-9 rounded-lg focus:border-[#dba100]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {trucks.map((truck) => (
              <Card
                key={truck._id}
                className={`bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 transition-all cursor-pointer group ${
                  selectedTruck === truck._id
                    ? "border-[#dba100] bg-[#dba100]/5"
                    : ""
                }`}
                onClick={() => setSelectedTruck(truck._id)}
              >
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-900 flex items-center justify-center">
                        <Truck className="w-5 h-5 text-zinc-400 group-hover:text-white transition-colors" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          {truck.user?.name}
                        </h3>
                        <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">
                          {truck.patent}
                        </span>
                      </div>
                    </div>
                    {/* Status Dot */}
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                  </div>

                  {/* Load Capacity Bar (Mock for now) */}
                  <div className="space-y-1 mb-2">
                    <div className="flex justify-between text-[9px] font-bold text-zinc-500 uppercase">
                      <span>Carga Actual</span>
                      <span>25%</span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden">
                      <div className="h-full w-1/4 bg-zinc-700" />
                    </div>
                  </div>

                  {/* Actions */}
                  {selectedTruck === truck._id && (
                    <div className="mt-4 pt-3 border-t border-zinc-800 animate-in slide-in-from-top-2">
                      <Button className="w-full h-8 text-[10px] font-black uppercase tracking-widest bg-[#dba100] text-black hover:bg-[#dba100]/90">
                        Ver Carga Detallada
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
