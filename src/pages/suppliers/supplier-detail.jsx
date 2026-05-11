import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Edit2,
  Building2,
  MapPin,
  Mail,
  Phone,
  Contact,
  Calendar,
  Clock,
  MoreVertical,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useGetSupplierQuery } from "@/api/supplierApi";
import { DRLoading } from "@/components/DRLoading";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function SupplierDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: supplierData, isLoading, error } = useGetSupplierQuery(id);
  const supplier = supplierData?.data?.supplier;

  if (isLoading) return <DRLoading />;

  if (error || !supplier) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-red-500">
        <p>Error al cargar el detalle del proveedor.</p>
        <Button
          variant="outline"
          onClick={() => navigate("/proveedores")}
          className="mt-4 border-zinc-800 text-zinc-400"
        >
          Volver al listado
        </Button>
      </div>
    );
  }

  const staticMapUrl =
    supplier.lat && supplier.lng
      ? `https://maps.googleapis.com/maps/api/staticmap?center=${
          supplier.lat
        },${
          supplier.lng
        }&zoom=15&size=800x300&maptype=roadmap&markers=color:0xF59E0B%7C${
          supplier.lat
        },${supplier.lng}&key=${
          import.meta.env.VITE_APP_MAP_API_KEY
        }&style=element:geometry%7Ccolor:0x212121&style=element:labels.icon%7Cvisibility:off&style=element:labels.text.fill%7Ccolor:0x757575&style=element:labels.text.stroke%7Ccolor:0x212121&style=feature:administrative%7Celement:geometry%7Ccolor:0x757575&style=feature:administrative.country%7Celement:labels.text.fill%7Ccolor:0x9e9e9e&style=feature:administrative.land_parcel%7Cvisibility:off&style=feature:administrative.locality%7Celement:labels.text.fill%7Ccolor:0xbdbdbd&style=feature:poi%7Celement:geometry%7Ccolor:0xeeeeee&style=feature:poi%7Celement:labels.text.fill%7Ccolor:0x757575&style=feature:road%7Celement:geometry.fill%7Ccolor:0x2c2c2c&style=feature:road%7Celement:labels.text.fill%7Ccolor:0x8a8a8a&style=feature:road.arterial%7Celement:geometry%7Ccolor:0x373737&style=feature:road.highway%7Celement:geometry%7Ccolor:0x3c3c3c&style=feature:road.highway.controlled_access%7Celement:geometry%7Ccolor:0x4e4e4e&style=feature:road.local%7Celement:labels.text.fill%7Ccolor:0x616161&style=feature:transit%7Celement:labels.text.fill%7Ccolor:0x757575&style=feature:water%7Celement:geometry%7Ccolor:0x000000&style=feature:water%7Celement:labels.text.fill%7Ccolor:0x3d3d3d`
      : null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-[1400px] mx-auto pb-12">
      {/* Breadcrumbs & Simple Nav */}
      <div className="flex items-center gap-2 text-xs text-zinc-500">
        <button
          onClick={() => navigate("/proveedores")}
          className="hover:text-primary transition-colors"
        >
          Proveedores
        </button>
        <ChevronRight className="h-3 w-3" />
        <span className="text-zinc-300">Detalle de Proveedor</span>
      </div>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-5">
          <Button
            variant="ghost"
            size="icon"
            className="text-zinc-400 hover:text-primary hover:bg-zinc-800/50 rounded-full h-12 w-12"
            onClick={() => navigate("/proveedores")}
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-extrabold tracking-tight text-white">
                {supplier.businessName}
              </h1>
              <Badge
                className={
                  supplier.state
                    ? "bg-primary/10 text-primary border-primary/20 px-3 py-0.5 text-xs font-bold"
                    : "bg-zinc-800 text-zinc-500 border-zinc-700 px-3 py-0.5 text-xs font-bold"
                }
              >
                {supplier.state ? "ACTIVO" : "INACTIVO"}
              </Badge>
            </div>
            <p className="text-zinc-400 text-sm max-w-2xl leading-relaxed">
              Gestión de perfil comercial y datos operativos del proveedor.
              {supplier.city && ` Operando actualmente desde ${supplier.city}.`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            className="bg-primary text-zinc-950 hover:bg-primary/90 font-bold px-6 h-11"
            onClick={() => navigate(`/proveedores/editar/${supplier._id}`)}
          >
            <Edit2 className="h-4 w-4 mr-2" /> Editar
          </Button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Data Cards */}
        <div className="lg:col-span-8 space-y-8">
          {/* Datos Fiscales */}
          <Card className="bg-zinc-950 border-zinc-900 overflow-hidden shadow-xl">
            <CardHeader className="border-b border-zinc-900/50 bg-zinc-900/20 py-4">
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-zinc-100 uppercase tracking-widest">
                <Building2 className="h-4 w-4 text-primary" /> Datos Fiscales
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                    Razón Social
                  </p>
                  <p className="text-lg text-zinc-100 font-semibold">
                    {supplier.businessName}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                    CUIT
                  </p>
                  <p className="text-lg text-zinc-100 font-semibold">
                    {supplier.cuit}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dirección */}
          <Card className="bg-zinc-950 border-zinc-900 overflow-hidden shadow-xl">
            <CardHeader className="border-b border-zinc-900/50 bg-zinc-900/20 py-4">
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-zinc-100 uppercase tracking-widest">
                <MapPin className="h-4 w-4 text-primary" /> Dirección
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                    Calle y Número
                  </p>
                  <p className="text-lg text-zinc-100 font-semibold">
                    {supplier.address}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                    Ciudad
                  </p>
                  <p className="text-lg text-zinc-100 font-semibold">
                    {supplier.city}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                    Provincia
                  </p>
                  <p className="text-lg text-zinc-100 font-semibold">
                    {supplier.province}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                    Código Postal
                  </p>
                  <p className="text-lg text-zinc-100 font-semibold">
                    {supplier.zip || "N/A"}
                  </p>
                </div>
              </div>

              {/* Map Preview */}
              {staticMapUrl && (
                <div className="relative group">
                  <img
                    src={staticMapUrl}
                    alt="Ubicación"
                    className="w-full h-[300px] object-cover border-t border-zinc-900"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <Button
                      variant="secondary"
                      className="bg-zinc-900/90 hover:bg-zinc-900 border border-zinc-800 text-white font-bold h-10 px-6 gap-2"
                      onClick={() =>
                        window.open(
                          `https://www.google.com/maps/search/?api=1&query=${supplier.lat},${supplier.lng}`,
                          "_blank"
                        )
                      }
                    >
                      <ExternalLink className="h-4 w-4 text-primary" /> Ver en
                      Google Maps
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          {/* Contacto */}
          <Card className="bg-zinc-950 border-zinc-900 shadow-xl">
            <CardHeader className="bg-zinc-900/20 py-4">
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-zinc-100 uppercase tracking-widest">
                <Contact className="h-4 w-4 text-primary" /> Contacto
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {supplier.email ? (
                <a
                  href={`mailto:${supplier.email}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 p-4 bg-zinc-900/30 rounded-xl border border-zinc-800/50 hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <div className="p-2 bg-zinc-900 rounded-lg group-hover:bg-primary/10 transition-colors">
                    <Mail className="h-5 w-5 text-zinc-500 group-hover:text-primary transition-colors" />
                  </div>
                  <div className="space-y-0.5 overflow-hidden">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                      Email
                    </p>
                    <p className="text-sm text-zinc-200 truncate font-medium">
                      {supplier.email}
                    </p>
                  </div>
                </a>
              ) : (
                <div className="flex items-start gap-4 p-4 bg-zinc-900/30 rounded-xl border border-zinc-800/50 opacity-50">
                  <div className="p-2 bg-zinc-900 rounded-lg">
                    <Mail className="h-5 w-5 text-zinc-500" />
                  </div>
                  <div className="space-y-0.5 overflow-hidden">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                      Email
                    </p>
                    <p className="text-sm text-zinc-200 truncate font-medium italic">
                      No registrado
                    </p>
                  </div>
                </div>
              )}

              {supplier.phone ? (
                <a
                  href={`https://wa.me/${supplier.phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 p-4 bg-zinc-900/30 rounded-xl border border-zinc-800/50 hover:border-[#25D366]/50 hover:bg-[#25D366]/5 transition-all group"
                >
                  <div className="p-2 bg-zinc-900 rounded-lg group-hover:bg-[#25D366]/10 transition-colors">
                    <Phone className="h-5 w-5 text-zinc-500 group-hover:text-[#25D366] transition-colors" />
                  </div>
                  <div className="space-y-0.5 overflow-hidden">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                      Teléfono / WhatsApp
                    </p>
                    <p className="text-sm text-zinc-200 font-medium">
                      {supplier.phone}
                    </p>
                  </div>
                </a>
              ) : (
                <div className="flex items-start gap-4 p-4 bg-zinc-900/30 rounded-xl border border-zinc-800/50 opacity-50">
                  <div className="p-2 bg-zinc-900 rounded-lg">
                    <Phone className="h-5 w-5 text-zinc-500" />
                  </div>
                  <div className="space-y-0.5 overflow-hidden">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                      Teléfono
                    </p>
                    <p className="text-sm text-zinc-200 truncate font-medium italic">
                      No registrado
                    </p>
                  </div>
                </div>
              )}
              <Button
                variant="ghost"
                className="w-full text-zinc-400 hover:text-primary text-xs font-bold uppercase tracking-widest h-10 mt-2"
              >
                Ver todos los contactos
              </Button>
            </CardContent>
          </Card>

          {/* Metadata de Registro */}
          <Card className="bg-zinc-950 border-dotted border-2 border-zinc-900 shadow-xl overflow-hidden">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center gap-2 text-zinc-500 mb-4 uppercase tracking-tighter text-[11px] font-black">
                <Clock className="h-3 w-3" /> Metadata de Registro
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-500 flex items-center gap-2">
                    <Calendar className="h-4 w-4" /> Creado
                  </span>
                  <span className="text-zinc-300 font-medium">
                    {supplier.createdAt
                      ? format(
                          new Date(supplier.createdAt),
                          "dd MMM, yyyy • HH:mm",
                          { locale: es }
                        )
                      : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-500 flex items-center gap-2">
                    <Clock className="h-4 w-4" /> Última actualización
                  </span>
                  <span className="text-zinc-300 font-medium">
                    {supplier.updatedAt
                      ? format(
                          new Date(supplier.updatedAt),
                          "dd MMM, yyyy • HH:mm",
                          { locale: es }
                        )
                      : "N/A"}
                  </span>
                </div>
              </div>

              <Separator className="bg-zinc-900" />

              <div className="flex items-center gap-4 pt-2">
                <div className="h-14 w-14 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500">
                  <Building2 className="h-7 w-7" />
                </div>
                <div className="space-y-0.5 overflow-hidden">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase italic">
                    ID Sistema
                  </p>
                  <p className="text-[11px] text-zinc-400 font-mono truncate">
                    {supplier._id}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Historial Card Simple */}
          <Card className="bg-zinc-950 border-zinc-900 bg-gradient-to-br from-zinc-950 to-zinc-900/50 shadow-xl">
            <CardContent className="p-6">
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-primary">
                  Historial de Órdenes
                </h3>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Este proveedor no tiene órdenes de compra pendientes
                  registradas en el sistema.
                </p>
                <Button
                  variant="link"
                  className="text-primary p-0 h-auto text-xs font-bold gap-1 mt-2"
                >
                  Ver transacciones <ChevronRight className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
