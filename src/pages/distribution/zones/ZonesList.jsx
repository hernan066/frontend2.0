import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  useGetDeliveryZonesQuery,
  useDeleteDeliveryZoneMutation,
} from "@/api/deliveryZoneApi";
import { useGetMeQuery } from "@/api/authApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Map,
  Plus,
  Search,
  MoreVertical,
  Pencil,
  Trash2,
  MapPin,
  CircleDollarSign,
} from "lucide-react";
import { DRLoading } from "@/components/DRLoading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Swal from "sweetalert2";
import {
  GoogleMap,
  useLoadScript,
  Polygon,
  Marker,
} from "@react-google-maps/api";

const mapContainerStyle = {
  width: "100%",
  height: "400px",
  borderRadius: "0.5rem",
};

const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
  {
    featureType: "poi",
    stylers: [{ visibility: "off" }], // Hide POIs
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
];

export default function ZonesList() {
  const navigate = useNavigate();
  const { data, isLoading } = useGetDeliveryZonesQuery();
  const { data: meData } = useGetMeQuery();
  const [deleteZone] = useDeleteDeliveryZoneMutation();
  const [searchTerm, setSearchTerm] = useState("");
  const [center, setCenter] = useState({ lat: -34.6037, lng: -58.3816 });

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_APP_MAP_API_KEY,
  });

  const zones = data?.data?.deliveryZones || [];

  const filteredZones = zones.filter((z) =>
    z.name?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  useEffect(() => {
    if (meData?.superUserData?.lat && meData?.superUserData?.lng) {
      setCenter({
        lat: meData.superUserData.lat,
        lng: meData.superUserData.lng,
      });
    }
  }, [meData]);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "Se eliminará esta zona de reparto.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      background: "#0a0a0a",
      color: "#fff",
    });

    if (result.isConfirmed) {
      try {
        await deleteZone(id).unwrap();
        Swal.fire({
          title: "Eliminado!",
          text: "La zona ha sido eliminada.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
          background: "#0a0a0a",
          color: "#fff",
        });
      } catch (error) {
        Swal.fire({
          title: "Error",
          text: "No se pudo eliminar.",
          icon: "error",
          background: "#0a0a0a",
          color: "#fff",
        });
      }
    }
  };

  if (isLoading || !isLoaded) return <DRLoading />;

  return (
    <div className="p-6 bg-black min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2">
            <Map className="w-6 h-6 text-[#dba100]" /> Zonas de Reparto
          </h1>
          <p className="text-zinc-500 text-sm mt-1">
            Define las áreas de cobertura y sus costos de envío.
          </p>
        </div>
        <Button
          onClick={() => navigate("/distribucion/zonas/nueva")}
          className="bg-[#dba100] text-black hover:bg-[#dba100]/90 font-bold"
        >
          <Plus className="w-4 h-4 mr-2" /> Nueva Zona
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Column */}
        <div className="lg:col-span-2 order-2 lg:order-1">
          <Card className="bg-zinc-900 border-zinc-800 h-full">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-[#dba100]" /> Mapa General de
                Zonas
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[400px] lg:h-[600px] p-0 overflow-hidden rounded-b-xl relative">
              <GoogleMap
                mapContainerStyle={{ width: "100%", height: "100%" }}
                zoom={12}
                center={center}
                options={{
                  styles: darkMapStyle,
                  disableDefaultUI: false, // Keep Zoom controls
                  streetViewControl: false,
                  mapTypeControl: false,
                  fullscreenControl: false,
                }}
              >
                <Marker position={center} label="🏠" title="Base Operativa" />

                {filteredZones.map((z) => {
                  if (!z.mapLimits || z.mapLimits.length === 0) return null;
                  const path = z.mapLimits.map((l) => ({
                    lat: l.lat,
                    lng: l.lng,
                  }));
                  return (
                    <Polygon
                      key={z._id}
                      paths={path}
                      options={{
                        fillColor: z.fillColor || "#dba100",
                        fillOpacity: 0.35,
                        strokeColor: z.fillColor || "#dba100",
                        strokeOpacity: 0.8,
                        strokeWeight: 2,
                        clickable: false,
                      }}
                    />
                  );
                })}
              </GoogleMap>
            </CardContent>
          </Card>
        </div>

        {/* List Column */}
        <div className="lg:col-span-1 order-1 lg:order-2 flex flex-col gap-6">
          {/* Filters */}
          <div className="flex items-center gap-4 bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <Input
                placeholder="Buscar zona..."
                className="pl-9 bg-zinc-950 border-zinc-800 text-white focus:border-[#dba100]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* List */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex-1">
            <Table>
              <TableHeader className="bg-zinc-950">
                <TableRow className="border-zinc-800 hover:bg-zinc-950">
                  <TableHead className="text-zinc-400 font-bold uppercase text-xs">
                    Zona / Costo
                  </TableHead>
                  <TableHead className="text-right text-zinc-400 font-bold uppercase text-xs">
                    Acción
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredZones.map((zone) => (
                  <TableRow
                    key={zone._id}
                    className="border-zinc-800 hover:bg-zinc-800/50 transition-colors"
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div
                          className="w-3 h-12 rounded-full shadow-sm"
                          style={{
                            backgroundColor: zone.fillColor || "#dba100",
                          }}
                        />
                        <div>
                          <p className="font-bold text-white text-sm">
                            {zone.name}
                          </p>
                          <div className="flex items-center gap-1 text-emerald-400 font-mono text-xs mt-1">
                            <CircleDollarSign className="w-3 h-3" />
                            {zone.cost}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-zinc-400 hover:text-white"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="bg-zinc-950 border-zinc-800 text-white"
                        >
                          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                          <DropdownMenuItem
                            onClick={() =>
                              navigate(`/distribucion/zonas/editar/${zone._id}`)
                            }
                            className="hover:bg-zinc-900 cursor-pointer"
                          >
                            <Pencil className="w-4 h-4 mr-2" /> Editar / Mapa
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDelete(zone._id)}
                            className="text-red-500 hover:bg-zinc-900 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4 mr-2" /> Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredZones.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="h-24 text-center text-zinc-500"
                    >
                      No se encontraron zonas.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
