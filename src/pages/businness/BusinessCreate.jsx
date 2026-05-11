import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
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
import { useCreateBusinessEntityMutation } from "@/api/businessEntityApi";
import {
  useLazyCheckZoneQuery,
  useGetDeliveryZonesQuery,
} from "@/api/deliveryZoneApi";
import { useSelector } from "react-redux";
import { selectSuperUserData } from "@/reduxToolkit/authSlice";
import AddressAutocomplete from "@/components/AddressAutocomplete";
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
];

export default function BusinessCreate() {
  const navigate = useNavigate();
  const [createBusiness, { isLoading }] = useCreateBusinessEntityMutation();
  const [triggerCheckZone] = useLazyCheckZoneQuery();
  const { data: zonesData } = useGetDeliveryZonesQuery();
  const superUser = useSelector(selectSuperUserData);

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_APP_MAP_API_KEY,
    libraries,
  });

  // New state to toggle between Business and Person
  const [entityType, setEntityType] = useState("business"); // "business" | "person"

  const [zoneStatus, setZoneStatus] = useState(null); // { inZone: boolean, name: string, id: string, msg: string }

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
    currentSuppliers: [],
    lat: null,
    lng: null,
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

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleTypeChange = (type) => {
    setEntityType(type);
    setFormData((prev) => ({ ...prev, businessCategory: "other" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.legalName || !formData.businessCategory) {
      Swal.fire({
        icon: "warning",
        title: "Atención",
        text: `Por favor completa el ${
          entityType === "business"
            ? "nombre del negocio"
            : "nombre de la persona"
        } y la categoría`,
        background: "#18181b",
        color: "#fff",
        confirmButtonColor: "#dba100",
      });
      return;
    }

    let finalData = {
      ...formData,
      location: {
        lat: formData.lat,
        lng: formData.lng,
      },
      phone: formData.phoneNumber
        ? `${formData.phonePrefix}${formData.phoneNumber.replace(/\s+/g, "")}`
        : "",
    };

    // Remove UI helpers
    delete finalData.phonePrefix;
    delete finalData.phoneNumber;

    // Geoloc Fallback if not selected from details
    if (!finalData.lat || !finalData.lng) {
      try {
        const fullAddress = `${formData.address}, ${formData.city}, ${formData.province}, Argentina`;
        const results = await getGeocode({ address: fullAddress });

        if (results && results.length > 0) {
          const { lat, lng } = await getLatLng(results[0]);
          finalData.lat = lat;
          finalData.lng = lng;
          // Check zone (sync await not needed for UI update but good for data)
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

        const result = await Swal.fire({
          title: "¿Dirección no detectada?",
          text: "No pudimos validar la ubicación exacta en el mapa. ¿Deseas guardar el registro de todas formas?",
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Sí, guardar igual",
          cancelButtonText: "Revisar dirección",
          background: "#18181b",
          color: "#fff",
          confirmButtonColor: "#dba100",
        });

        if (!result.isConfirmed) return;
      }
    }

    try {
      const result = await createBusiness(finalData).unwrap();
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Registro Exitoso",
        text: "La entidad ha sido creada correctamente",
        showConfirmButton: false,
        timer: 3000,
        background: "#18181b",
        color: "#fff",
      });
      navigate(`/intelligence/profile/${result._id}`);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.data?.message || "No se pudo realizar el registro",
        background: "#18181b",
        color: "#fff",
        confirmButtonColor: "#dba100",
      });
    }
  };

  if (loadError)
    return (
      <div className="text-red-500 p-6 text-center">
        Error al cargar Google Maps
      </div>
    );
  if (!isLoaded)
    return (
      <div className="flex justify-center p-20">
        <Loader2 className="h-10 w-10 animate-spin text-[#dba100]" />
      </div>
    );

  return (
    <div className=" mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/intelligence/matrix")}
            className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Nuevo <span className="text-[#dba100]">Registro</span>
            </h1>
            <p className="text-zinc-500 text-sm">
              Inicia la gestión comercial de un nuevo{" "}
              {entityType === "business" ? "negocio" : "particular"}.
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            variant="ghost"
            onClick={() => navigate("/intelligence/matrix")}
            className="text-zinc-400 hover:text-white"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            className="bg-[#dba100] hover:bg-[#dba100]/90 text-black font-black px-8"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <CheckCircle2 className="w-4 h-4 mr-2" />
            )}
            Guardar {entityType === "business" ? "Negocio" : "Persona"}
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
                  placeholder={
                    entityType === "business"
                      ? "Ej: Parrilla Don Juan"
                      : "Ej: Carlos Pérez"
                  }
                  className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-700"
                  value={formData.legalName}
                  onChange={(e) => handleChange("legalName", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  {entityType === "business"
                    ? "Nombre del Dueño"
                    : "Alias / Referencia"}
                </label>
                <Input
                  placeholder={
                    entityType === "business"
                      ? "Ej: Juan Pérez"
                      : "Ej: 'El Gordo' Carlos"
                  }
                  className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-700"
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
                    placeholder="Ej: CABA"
                    className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-700"
                    value={formData.city}
                    onChange={(e) => handleChange("city", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                    Provincia / Estado
                  </label>
                  <Input
                    placeholder="Ej: Buenos Aires"
                    className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-700"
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
                    placeholder="Ej: 11 4444-5555"
                    className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-700 flex-1"
                    value={formData.phoneNumber}
                    onChange={(e) => {
                      const cleaned = e.target.value.replace(/[^\d\s-]/g, "");
                      handleChange("phoneNumber", cleaned);
                    }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Email
                </label>
                <Input
                  type="email"
                  placeholder="Ej: contacto@entidad.com"
                  className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-700"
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
                Control de Calidad
              </h3>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                  Etapa Inicial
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
                  Valoración / Potencial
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
            <Card className="p-6 bg-[#dba100]/5 border-[#dba100]/20 animate-in zoom-in-95 duration-300">
              <div className="flex items-center gap-2 mb-6">
                <Zap className="w-5 h-5 text-[#dba100]" />
                <h3 className="text-xs font-black uppercase tracking-widest text-[#dba100]">
                  Inteligencia de Mercado
                </h3>
              </div>

              {/* Map & Zone Selector */}
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                {/* Map Preview */}
                <div className="h-48 w-full rounded-xl overflow-hidden border border-zinc-800 relative bg-zinc-900">
                  <GoogleMap
                    mapContainerStyle={{ width: "100%", height: "100%" }}
                    center={
                      formData.lat && formData.lng
                        ? { lat: formData.lat, lng: formData.lng }
                        : {
                            lat: superUser?.location?.lat || -34.603722,
                            lng: superUser?.location?.lng || -58.381592,
                          }
                    }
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
                    {formData.lat && formData.lng && (
                      <Marker
                        position={{ lat: formData.lat, lng: formData.lng }}
                      />
                    )}
                  </GoogleMap>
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
                    onValueChange={(val) => handleChange("deliveryZone", val)} // Manual override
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
            </Card>
          )}

          {entityType === "person" && (
            <div className="p-6 bg-zinc-900/30 rounded-2xl border border-zinc-800 text-center animate-in zoom-in-95 duration-300">
              <User className="w-8 h-8 text-zinc-600 mx-auto mb-3" />
              <p className="text-[10px] text-zinc-500 leading-relaxed">
                Registrar personas particulares permite llevar un historial de
                sus compras directas en el local y ofrecerles un trato
                preferencial en futuras visitas.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
