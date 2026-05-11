import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useLoadScript, GoogleMap, Marker } from "@react-google-maps/api";
import { getGeocode, getLatLng } from "use-places-autocomplete";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Phone,
  Mail,
  Target,
  Zap,
  Star,
  Loader2,
  CheckCircle2,
  User,
  Briefcase,
  Save,
  Truck,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  useGetBusinessEntityByIdQuery,
  useUpdateBusinessEntityMutation,
} from "@/api/businessEntityApi";
import {
  useLazyCheckZoneQuery,
  useGetDeliveryZonesQuery,
} from "@/api/deliveryZoneApi";
import AddressAutocomplete from "@/components/AddressAutocomplete";
import { DRLoading } from "@/components/DRLoading";
import Swal from "sweetalert2";

const libraries = ["places"];

const countryCodes = [
  { code: "+54", label: "AR (+54)", flag: "🇦🇷" },
  { code: "+598", label: "UY (+598)", flag: "🇺🇾" },
  { code: "+56", label: "CL (+56)", flag: "🇨🇱" },
  { code: "+55", label: "BR (+55)", flag: "🇧🇷" },
  { code: "+595", label: "PY (+595)", flag: "🇵🇾" },
  { code: "+591", label: "BO (+591)", flag: "🇧🇴" },
  { code: "+1", label: "US (+1)", flag: "🇺🇸" },
  { code: "+34", label: "ES (+34)", flag: "🇪🇸" },
];

const BUSINESS_CATEGORIES = [
  { value: "butcher", label: "Carnicería" },
  { value: "poultry", label: "Pollería" },
  { value: "grocery", label: "Almacén/Minimarket" },
  { value: "kiosk", label: "Kiosco" },
  { value: "supermarket", label: "Supermercado" },
  { value: "restaurant", label: "Restaurante" },
  { value: "grill", label: "Parrilla" },
  { value: "rotisserie", label: "Rotisería" },
  { value: "other", label: "Otro Negocio" },
];

const PERSON_CATEGORIES = [{ value: "other", label: "Persona Particular" }];

const STAGES = [
  { value: "prospect", label: "Prospecto (Relevamiento)" },
  { value: "lead", label: "Lead (Interés)" },
  { value: "qualified", label: "Calificado (Alto Potencial)" },
  { value: "client", label: "Cliente Activo" },
  { value: "inactive", label: "Cliente Inactivo" },
  { value: "lost", label: "Oportunidad Perdida" },
];

export default function BusinessEdit() {
  const navigate = useNavigate();
  const { id } = useParams();

  const {
    data: entity,
    isLoading: isFetching,
    isError,
  } = useGetBusinessEntityByIdQuery(id);
  const [updateBusiness, { isLoading: isUpdating }] =
    useUpdateBusinessEntityMutation();
  const [triggerCheckZone] = useLazyCheckZoneQuery();
  const { data: zonesData } = useGetDeliveryZonesQuery();

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_APP_MAP_API_KEY,
    libraries,
  });

  const [entityType, setEntityType] = useState("business");

  const [zoneStatus, setZoneStatus] = useState(null);

  const [formData, setFormData] = useState({
    legalName: "",
    ownerName: "",
    businessCategory: "other",
    lifecycleStage: "prospect",
    potentialScore: 3,
    address: "",
    city: "",
    province: "",
    postalCode: "",
    phone: "",
    phonePrefix: "+54",
    phoneNumber: "",
    contactEmail: "",
    sellsOurCategories: false,
    lat: null,
    lng: null,
    taxId: "",
    alias: "",
    deliveryZone: null,
  });

  const checkZone = async (lat, lng) => {
    try {
      const { data } = await triggerCheckZone({ lat, lng });
      if (data && data.inZone) {
        setZoneStatus({
          inZone: true,
          name: data.zone.name,
          id: data.zone._id,
        });
        setFormData((prev) => ({ ...prev, deliveryZone: data.zone._id }));
      } else {
        setZoneStatus({
          inZone: false,
          msg: "Fuera de zona de reparto",
        });
        setFormData((prev) => ({ ...prev, deliveryZone: null }));
      }
    } catch (error) {
      console.error("Error checking zone", error);
    }
  };

  useEffect(() => {
    if (entity) {
      setEntityType(entity.entityType || "business");

      // Parse phone
      let prefix = "+54";
      let number = entity.phone || "";
      const matchedPrefix = countryCodes.find((c) => number.startsWith(c.code));
      if (matchedPrefix) {
        prefix = matchedPrefix.code;
        number = number.slice(prefix.length);
      }

      setFormData({
        legalName: entity.legalName || "",
        ownerName: entity.ownerName || "",
        businessCategory: entity.businessCategory || "other",
        lifecycleStage: entity.lifecycleStage || "prospect",
        potentialScore: entity.potentialScore || 3,
        address: entity.address || "",
        city: entity.city || "",
        province: entity.province || "",
        postalCode: entity.postalCode || "",
        phone: entity.phone || "",
        phonePrefix: prefix,
        phoneNumber: number,
        contactEmail: entity.contactEmail || "",
        sellsOurCategories: entity.sellsOurCategories || false,
        lat: entity.location?.lat || null,
        lng: entity.location?.lng || null,
        taxId: entity.taxId || "",
        alias: entity.alias || "",
        deliveryZone: entity.deliveryZone || null,
      });

      // Init zone check if coords exist
      if (entity.location?.lat && entity.location?.lng) {
        checkZone(entity.location.lat, entity.location.lng);
      }
    }
  }, [entity]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleTypeChange = (type) => {
    setEntityType(type);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.legalName || !formData.businessCategory) {
      Swal.fire({
        icon: "warning",
        title: "Atención",
        text: "Por favor completa los campos obligatorios",
        background: "#18181b",
        color: "#fff",
        confirmButtonColor: "#dba100",
      });
      return;
    }

    let finalData = {
      ...formData,
      entityType,
      phone: formData.phoneNumber
        ? `${formData.phonePrefix}${formData.phoneNumber.replace(/\s+/g, "")}`
        : "",
      location: {
        lat: formData.lat,
        lng: formData.lng,
      },
      deliveryZone: formData.deliveryZone,
    };

    // Remove UI helpers
    delete finalData.phonePrefix;
    delete finalData.phoneNumber;
    delete finalData.lat;
    delete finalData.lng;

    // Geoloc Fallback if not selected from details
    if (!finalData.location.lat || !finalData.location.lng) {
      try {
        const fullAddress = `${formData.address}, ${formData.city}, ${formData.province}, Argentina`;
        const results = await getGeocode({ address: fullAddress });

        if (results && results.length > 0) {
          const { lat, lng } = await getLatLng(results[0]);
          finalData.location.lat = lat;
          finalData.location.lng = lng;
          // Check zone
          try {
            const { data: zoneData } = await triggerCheckZone({ lat, lng });
            if (zoneData && zoneData.inZone) {
              finalData.deliveryZone = zoneData.zone._id;
            }
          } catch (e) {
            console.warn("Zone check failed in fallback", e);
          }
        }
      } catch (error) {
        console.warn(
          "No se pudo geolocalizar la dirección manualmente:",
          error,
        );
      }
    }

    try {
      await updateBusiness({ id, ...finalData }).unwrap();
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Perfil Actualizado",
        showConfirmButton: false,
        timer: 2000,
        background: "#18181b",
        color: "#fff",
      });
      navigate(`/intelligence/profile/${id}`);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.data?.message || "No se pudo actualizar el registro",
        background: "#18181b",
        color: "#fff",
        confirmButtonColor: "#dba100",
      });
    }
  };

  if (isFetching || !isLoaded) return <DRLoading />;

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-red-500">
        <p>No se pudo cargar la información para editar.</p>
        <Button onClick={() => navigate(-1)} className="mt-4">
          Volver
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Editar <span className="text-[#dba100]">Entidad</span>
            </h1>
            <p className="text-zinc-500 text-sm">
              Actualiza la información comercial y estratégica de{" "}
              {formData.legalName}.
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="text-zinc-400 hover:text-white"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isUpdating}
            className="bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black px-8"
          >
            {isUpdating ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Guardar Cambios
          </Button>
        </div>
      </div>

      {/* Adaptive Type Selector */}
      <div className="flex gap-4 p-1 bg-zinc-900/50 border border-zinc-800 rounded-2xl w-fit">
        <button
          onClick={() => handleTypeChange("business")}
          className={`px-6 py-3 rounded-xl flex items-center gap-3 transition-all ${
            entityType === "business"
              ? "bg-[#dba100] text-black font-bold shadow-lg"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <Briefcase className="w-4 h-4" />
          Negocio / Empresa
        </button>
        <button
          onClick={() => handleTypeChange("person")}
          className={`px-6 py-3 rounded-xl flex items-center gap-3 transition-all ${
            entityType === "person"
              ? "bg-[#dba100] text-black font-bold shadow-lg"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <User className="w-4 h-4" />
          Particular / Persona
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Form Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Identity Section */}
          <Card className="p-6 bg-zinc-950/50 border-zinc-800">
            <div className="flex items-center gap-2 mb-6">
              {entityType === "business" ? (
                <Building2 className="w-5 h-5 text-[#dba100]" />
              ) : (
                <User className="w-5 h-5 text-[#dba100]" />
              )}
              <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400">
                Identificación de{" "}
                {entityType === "business" ? "la Entidad" : "la Persona"}
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  {entityType === "business"
                    ? "Nombre Legal / Comercial *"
                    : "Nombre y Apellido *"}
                </label>
                <Input
                  className="bg-zinc-900 border-zinc-800 text-white"
                  value={formData.legalName}
                  onChange={(e) => handleChange("legalName", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  {entityType === "business"
                    ? "Alias / Nombre Fantasía"
                    : "Alias / Referencia"}
                </label>
                <Input
                  className="bg-zinc-900 border-zinc-800 text-white"
                  value={formData.alias}
                  onChange={(e) => handleChange("alias", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  {entityType === "business"
                    ? "CUIT (Tax ID)"
                    : "DNI / Identificación"}
                </label>
                <Input
                  className="bg-zinc-900 border-zinc-800 text-white"
                  value={formData.taxId}
                  onChange={(e) => handleChange("taxId", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  {entityType === "business"
                    ? "Nombre del Dueño"
                    : "Persona de Contacto"}
                </label>
                <Input
                  className="bg-zinc-900 border-zinc-800 text-white"
                  value={formData.ownerName}
                  onChange={(e) => handleChange("ownerName", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  {entityType === "business"
                    ? "Giro del Negocio *"
                    : "Tipo de Perfil *"}
                </label>
                <Select
                  value={formData.businessCategory}
                  onValueChange={(val) => handleChange("businessCategory", val)}
                >
                  <SelectTrigger className="bg-zinc-900 border-zinc-800 text-white capitalize">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                    {(entityType === "business"
                      ? BUSINESS_CATEGORIES
                      : PERSON_CATEGORIES
                    ).map((cat) => (
                      <SelectItem
                        key={cat.value}
                        value={cat.value}
                        className="capitalize"
                      >
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>

          {/* Location Section */}
          <Card className="p-6 bg-zinc-950/50 border-zinc-800">
            <div className="flex items-center gap-2 mb-6">
              <MapPin className="w-5 h-5 text-zinc-500" />
              <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400">
                Ubicación Geográfica
              </h3>
            </div>

            {/* Map & Zone Selector */}
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
              {/* Map Preview */}
              <div className="h-48 w-full rounded-xl overflow-hidden border border-zinc-800 relative bg-zinc-900">
                {formData.lat && formData.lng ? (
                  <GoogleMap
                    mapContainerStyle={{ width: "100%", height: "100%" }}
                    center={{ lat: formData.lat, lng: formData.lng }}
                    zoom={15}
                    options={{
                      disableDefaultUI: true,
                      zoomControl: false,
                      mapTypeControl: false,
                      streetViewControl: false,
                      fullscreenControl: false,
                      clickableIcons: false,
                      styles: [
                        {
                          elementType: "geometry",
                          stylers: [{ color: "#212121" }],
                        },
                        {
                          elementType: "labels.icon",
                          stylers: [{ visibility: "off" }],
                        },
                        {
                          elementType: "labels.text.fill",
                          stylers: [{ color: "#757575" }],
                        },
                        {
                          elementType: "labels.text.stroke",
                          stylers: [{ color: "#212121" }],
                        },
                        {
                          featureType: "administrative",
                          elementType: "geometry",
                          stylers: [{ color: "#757575" }],
                        },
                        {
                          featureType: "administrative.country",
                          elementType: "labels.text.fill",
                          stylers: [{ color: "#9e9e9e" }],
                        },
                        {
                          featureType: "administrative.land_parcel",
                          stylers: [{ visibility: "off" }],
                        },
                        {
                          featureType: "administrative.locality",
                          elementType: "labels.text.fill",
                          stylers: [{ color: "#bdbdbd" }],
                        },
                        {
                          featureType: "poi",
                          elementType: "labels.text.fill",
                          stylers: [{ color: "#757575" }],
                        },
                        {
                          featureType: "poi.park",
                          elementType: "geometry",
                          stylers: [{ color: "#18181b" }],
                        },
                        {
                          featureType: "poi.park",
                          elementType: "labels.text.fill",
                          stylers: [{ color: "#616161" }],
                        },
                        {
                          featureType: "poi.park",
                          elementType: "labels.text.stroke",
                          stylers: [{ color: "#1b1b1b" }],
                        },
                        {
                          featureType: "road",
                          elementType: "geometry.fill",
                          stylers: [{ color: "#2c2c2c" }],
                        },
                        {
                          featureType: "road",
                          elementType: "labels.text.fill",
                          stylers: [{ color: "#8a8a8a" }],
                        },
                        {
                          featureType: "road.arterial",
                          elementType: "geometry",
                          stylers: [{ color: "#373737" }],
                        },
                        {
                          featureType: "road.highway",
                          elementType: "geometry",
                          stylers: [{ color: "#3c3c3c" }],
                        },
                        {
                          featureType: "road.highway.controlled_access",
                          elementType: "geometry",
                          stylers: [{ color: "#4e4e4e" }],
                        },
                        {
                          featureType: "road.local",
                          elementType: "labels.text.fill",
                          stylers: [{ color: "#616161" }],
                        },
                        {
                          featureType: "transit",
                          elementType: "labels.text.fill",
                          stylers: [{ color: "#757575" }],
                        },
                        {
                          featureType: "water",
                          elementType: "geometry",
                          stylers: [{ color: "#000000" }],
                        },
                        {
                          featureType: "water",
                          elementType: "labels.text.fill",
                          stylers: [{ color: "#3d3d3d" }],
                        },
                      ],
                    }}
                  >
                    <Marker
                      position={{ lat: formData.lat, lng: formData.lng }}
                    />
                  </GoogleMap>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-zinc-600 text-xs">
                    <MapPin className="w-4 h-4 mr-2" />
                    Selecciona una dirección para ver el mapa
                  </div>
                )}
              </div>

              {/* Zone Selector */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex items-center justify-between">
                  Zona de Reparto
                  {zoneStatus && (
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded-full ${zoneStatus.inZone ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"}`}
                    >
                      {zoneStatus.inZone
                        ? "Detectada Automáticamente"
                        : zoneStatus.msg}
                    </span>
                  )}
                </label>
                <Select
                  value={formData.deliveryZone || ""}
                  onValueChange={(val) => handleChange("deliveryZone", val)}
                >
                  <SelectTrigger className="bg-zinc-900 border-zinc-800 text-white">
                    <SelectValue placeholder="Seleccionar Zona..." />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                    {zonesData?.data?.deliveryZones?.map((z) => (
                      <SelectItem key={z._id} value={z._id}>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{
                              backgroundColor: z.fillColor || "#dba100",
                            }}
                          />
                          {z.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Dirección (Autocomplete)
                </label>
                <AddressAutocomplete
                  value={formData.address}
                  onChange={(val) => handleChange("address", val)}
                  onSelectDetails={(details) => {
                    setFormData((prev) => ({
                      ...prev,
                      lat: details.lat || prev.lat,
                      lng: details.lng || prev.lng,
                      address: details.address || prev.address,
                      city: details.city || prev.city,
                      province: details.province || prev.province,
                      postalCode: details.zip || prev.postalCode,
                    }));
                    if (details.lat && details.lng) {
                      checkZone(details.lat, details.lng);
                    }
                  }}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                    Ciudad
                  </label>
                  <Input
                    className="bg-zinc-900 border-zinc-800 text-white"
                    value={formData.city}
                    onChange={(e) => handleChange("city", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                    Provincia / Estado
                  </label>
                  <Input
                    className="bg-zinc-900 border-zinc-800 text-white"
                    value={formData.province}
                    onChange={(e) => handleChange("province", e.target.value)}
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* Contact Section */}
          <Card className="p-6 bg-zinc-950/50 border-zinc-800">
            <div className="flex items-center gap-2 mb-6">
              <Phone className="w-5 h-5 text-zinc-500" />
              <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400">
                Canales de Contacto
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Teléfono (WhatsApp)
                </label>
                <div className="flex gap-2">
                  <Select
                    value={formData.phonePrefix}
                    onValueChange={(val) => handleChange("phonePrefix", val)}
                  >
                    <SelectTrigger className="w-[110px] bg-zinc-900 border-zinc-800 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-950 border-zinc-800 text-white">
                      {countryCodes.map((item) => (
                        <SelectItem key={item.code} value={item.code}>
                          <span className="flex items-center gap-2">
                            <span>{item.flag}</span>
                            <span>{item.code}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    className="bg-zinc-900 border-zinc-800 text-white flex-1"
                    value={formData.phoneNumber}
                    onChange={(e) =>
                      handleChange(
                        "phoneNumber",
                        e.target.value.replace(/[^\d\s-]/g, ""),
                      )
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Email
                </label>
                <Input
                  type="email"
                  className="bg-zinc-900 border-zinc-800 text-white"
                  value={formData.contactEmail}
                  onChange={(e) => handleChange("contactEmail", e.target.value)}
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          {/* Status & Potential */}
          <Card className="p-6 bg-zinc-950/50 border-zinc-800">
            <div className="flex items-center gap-2 mb-6">
              <Target className="w-5 h-5 text-zinc-500" />
              <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400">
                Estatus Comercial
              </h3>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Etapa de Ciclo de Vida
                </label>
                <Select
                  value={formData.lifecycleStage}
                  onValueChange={(val) => handleChange("lifecycleStage", val)}
                >
                  <SelectTrigger className="bg-zinc-900 border-zinc-800 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                    {STAGES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex justify-between">
                  Valoración de Potencial
                  <span className="text-[#dba100]">
                    {formData.potentialScore}/5
                  </span>
                </label>
                <div className="flex justify-between gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleChange("potentialScore", s)}
                      className={`flex-1 h-8 rounded-lg border transition-all flex items-center justify-center ${
                        formData.potentialScore >= s
                          ? "bg-[#dba100]/20 border-[#dba100] text-[#dba100]"
                          : "bg-zinc-900 border-zinc-800 text-zinc-700 hover:border-zinc-700"
                      }`}
                    >
                      <Star
                        className={`w-3 h-3 ${
                          formData.potentialScore >= s ? "fill-[#dba100]" : ""
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* IQ Commercial */}
          {entityType === "business" && (
            <Card className="p-6 bg-[#dba100]/5 border-[#dba100]/20">
              <div className="flex items-center gap-2 mb-6">
                <Zap className="w-5 h-5 text-[#dba100]" />
                <h3 className="text-xs font-black uppercase tracking-widest text-[#dba100]">
                  Inteligencia
                </h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-white">
                      Vende nuestras categorías?
                    </p>
                    <p className="text-[9px] text-zinc-500">
                      Cárnicos, Pollo, Elaborados.
                    </p>
                  </div>
                  <Switch
                    checked={formData.sellsOurCategories}
                    onCheckedChange={(val) =>
                      handleChange("sellsOurCategories", val)
                    }
                  />
                </div>
              </div>
            </Card>
          )}

          <div className="p-4 bg-zinc-900/30 rounded-2xl border border-zinc-800/50 italic text-[10px] text-zinc-500 leading-relaxed text-center">
            "Los cambios en el nombre legal o CUIT quedarán registrados en el
            historial de auditoría del negocio."
          </div>
        </div>
      </div>
    </div>
  );
}
