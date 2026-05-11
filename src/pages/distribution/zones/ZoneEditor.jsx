import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  GoogleMap,
  useLoadScript,
  Polygon,
  DrawingManager,
  Marker,
} from "@react-google-maps/api";
import {
  useGetDeliveryZoneQuery,
  useGetDeliveryZonesQuery,
  usePostDeliveryZoneMutation,
  usePutDeliveryZoneMutation,
  usePutDeleteMapZoneMutation,
} from "@/api/deliveryZoneApi";
import { useGetMeQuery } from "@/api/authApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowLeft,
  Save,
  Map as MapIcon,
  RotateCcw,
  Loader2,
} from "lucide-react";
import { DRLoading } from "@/components/DRLoading";
import Swal from "sweetalert2";

// Map Styles (Dark Mode) - Same as TrafficControl
const mapContainerStyle = {
  width: "100%",
  height: "600px",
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
];

const zoneSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  cost: z.string().min(1, "El costo es obligatorio"), // Backend expects string?
  fillColor: z.string().default("#dba100"),
});

export default function ZoneEditor() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();

  // API Hooks
  const { data: meData } = useGetMeQuery();
  const {
    data: zoneData,
    isLoading: isLoadingZone,
    refetch,
  } = useGetDeliveryZoneQuery(id, { skip: !isEdit });

  // Fetch ALL zones to show context
  const { data: allZonesData } = useGetDeliveryZonesQuery();

  // Filter other zones
  const otherZones = React.useMemo(() => {
    const all = allZonesData?.data?.deliveryZones || [];
    if (!isEdit) return all;
    return all.filter((z) => z._id !== id);
  }, [allZonesData, isEdit, id]);

  const [createZone, { isLoading: isCreating }] = usePostDeliveryZoneMutation();
  const [updateZone, { isLoading: isUpdating }] = usePutDeliveryZoneMutation();
  const [deleteMapZone, { isLoading: isDeletingMap }] =
    usePutDeleteMapZoneMutation();

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_APP_MAP_API_KEY,
    libraries: ["drawing"],
  });

  const [mapLimits, setMapLimits] = useState([]); // Array of {lat, lng}
  const [center, setCenter] = useState({ lat: -34.6037, lng: -58.3816 });
  const polygonRef = useRef(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(zoneSchema),
    defaultValues: {
      name: "",
      cost: "",
      fillColor: "#dba100",
    },
  });

  // Load Data
  useEffect(() => {
    if (isEdit && zoneData?.data?.deliveryZone) {
      const z = zoneData.data.deliveryZone;
      reset({
        name: z.name,
        cost: z.cost,
        fillColor: z.fillColor || "#dba100",
      });
      if (z.mapLimits && z.mapLimits.length > 0) {
        setMapLimits(z.mapLimits.map((l) => ({ lat: l.lat, lng: l.lng })));
      }
    }
  }, [isEdit, zoneData, reset]);

  // Set Local Center
  useEffect(() => {
    if (meData?.superUserData?.lat && meData?.superUserData?.lng) {
      setCenter({
        lat: meData.superUserData.lat,
        lng: meData.superUserData.lng,
      });
    }
  }, [meData]);

  // Polygon Event Handlers
  const onPolygonComplete = (polygon) => {
    // Extract paths
    const path = polygon.getPath();
    const limits = [];
    for (let i = 0; i < path.getLength(); i++) {
      const p = path.getAt(i);
      limits.push({ lat: p.lat(), lng: p.lng() });
    }
    setMapLimits(limits);
    polygon.setMap(null); // Remove original drawing polygon to prevent duplicates, we render our own controlled Polygon
  };

  const onPolygonEdit = () => {
    if (polygonRef.current) {
      const path = polygonRef.current.getPath();
      const limits = [];
      for (let i = 0; i < path.getLength(); i++) {
        const p = path.getAt(i);
        limits.push({ lat: p.lat(), lng: p.lng() });
      }
      setMapLimits(limits);
    }
  };

  const onLoadPolygon = (polygon) => {
    polygonRef.current = polygon;
  };

  const handleClearMap = async () => {
    setMapLimits([]);
    if (isEdit) {
      // Optionally call backend to clear it immediately, or just wait for Save
      // But user might want to Redraw without strict saving.
      // Let's just clear state for now.
    }
  };

  const onSubmit = async (data) => {
    if (mapLimits.length === 0) {
      Swal.fire(
        "Atención",
        "Es recomendable dibujar la zona en el mapa.",
        "warning",
      );
    }

    const payload = {
      ...data,
      mapLimits: mapLimits.length > 0 ? mapLimits : undefined,
    };

    try {
      if (isEdit) {
        await updateZone({ id, ...payload }).unwrap();
        Swal.fire("Actualizado", "Zona actualizada correctamente", "success");
      } else {
        await createZone(payload).unwrap();
        Swal.fire("Creado", "Zona creada correctamente", "success");
        navigate("/distribucion/zonas/lista");
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "No se pudo guardar la zona", "error");
    }
  };

  if (!isLoaded || (isEdit && isLoadingZone)) return <DRLoading />;

  return (
    <div className="p-6 bg-black min-h-screen">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/distribucion/zonas/lista")}
        >
          <ArrowLeft className="w-6 h-6 text-zinc-400" />
        </Button>
        <div>
          <h1 className="text-2xl font-black text-white uppercase tracking-tight">
            {isEdit ? "Editar Zona" : "Nueva Zona de Reparto"}
          </h1>
          <p className="text-zinc-500 text-sm">
            {isEdit
              ? "Modifica los datos y el área de cobertura."
              : "Define una nueva zona y dibújala en el mapa."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <Card className="bg-zinc-900 border-zinc-800 lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <MapIcon className="w-5 h-5 text-[#dba100]" /> Datos Generales
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-zinc-300">
                  Nombre de la Zona
                </Label>
                <Input
                  id="name"
                  {...register("name")}
                  className="bg-zinc-950 border-zinc-800 text-white"
                  placeholder="Ej: Zona Norte"
                />
                {errors.name && (
                  <span className="text-xs text-red-500">
                    {errors.name.message}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="cost" className="text-zinc-300">
                  Costo de Envío
                </Label>
                <Input
                  id="cost"
                  type="number"
                  {...register("cost")}
                  className="bg-zinc-950 border-zinc-800 text-white"
                  placeholder="0.00"
                />
                {errors.cost && (
                  <span className="text-xs text-red-500">
                    {errors.cost.message}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="fillColor" className="text-zinc-300">
                  Color de Identificación
                </Label>
                <div className="flex items-center gap-3">
                  <Input
                    id="fillColor"
                    type="color"
                    {...register("fillColor")}
                    className="w-12 h-12 p-1 bg-zinc-950 border-zinc-800 cursor-pointer"
                  />
                  <span className="text-zinc-500 text-sm uppercase">
                    {watch("fillColor")}
                  </span>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <Button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="flex-1 bg-[#dba100] text-black hover:bg-[#dba100]/90 font-bold"
                >
                  {(isCreating || isUpdating) && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  {isEdit ? "Guardar Cambios" : "Crear Zona"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Map */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-zinc-900 border-zinc-800 overflow-hidden relative">
            {/* Map Controls Overlay */}
            <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
              {mapLimits.length > 0 && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={handleClearMap}
                  className="shadow-lg"
                >
                  <RotateCcw className="w-4 h-4 mr-2" /> Borrar Dibujo
                </Button>
              )}
            </div>

            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              zoom={13}
              center={center}
              options={{
                styles: darkMapStyle,
                disableDefaultUI: false,
                streetViewControl: false,
                mapTypeControl: false,
              }}
            >
              {/* Center Marker */}
              <Marker position={center} label="🏠" title="Base" />

              {/* Render OTHER zones for context (Neutral Color) */}
              {otherZones.map((z) => {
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
                      fillColor: "#71717a", // zinc-500 neutral
                      fillOpacity: 0.15,
                      strokeColor: "#71717a",
                      strokeOpacity: 0.5,
                      strokeWeight: 1,
                      clickable: false,
                    }}
                  />
                );
              })}

              {/* Existing Polygon (Editable) */}
              {mapLimits.length > 0 ? (
                <Polygon
                  onLoad={onLoadPolygon}
                  paths={mapLimits}
                  editable
                  draggable
                  onMouseUp={onPolygonEdit}
                  onDragEnd={onPolygonEdit}
                  options={{
                    fillColor: watch("fillColor"),
                    fillOpacity: 0.3,
                    strokeColor: watch("fillColor"),
                    strokeOpacity: 1,
                    strokeWeight: 2,
                  }}
                />
              ) : (
                /* Drawing Manager - Only shown if no polygon exists */
                <DrawingManager
                  onPolygonComplete={onPolygonComplete}
                  options={{
                    drawingControl: true,
                    drawingControlOptions: {
                      position: window.google.maps.ControlPosition.TOP_CENTER,
                      drawingModes: ["polygon"],
                    },
                    polygonOptions: {
                      fillColor: watch("fillColor"),
                      fillOpacity: 0.3,
                      strokeColor: watch("fillColor"),
                      strokeWeight: 2,
                      editable: true,
                    },
                  }}
                />
              )}
            </GoogleMap>
          </Card>
        </div>
      </div>
    </div>
  );
}
