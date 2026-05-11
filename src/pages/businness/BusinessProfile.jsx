import React, { useState } from "react";
import { PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Edit2,
  Share,
  Zap,
  Mail,
  Phone,
  MoreHorizontal,
  CheckCircle2,
  Star,
  TrendingUp,
  Search,
  Calendar,
  Mic,
  Paperclip,
  PhoneCall,
  Store,
  FileText,
  BrainCircuit,
  ShieldCheck,
  Building2,
  Globe,
  BarChart3,
  Loader2,
  QrCode,
  MapPin,
  Wallet,
  AlertTriangle,
  ShoppingBag
} from "lucide-react";
import { DRLoading } from "@/components/DRLoading";
import { useGetBusinessEntityByIdQuery } from "@/api/businessEntityApi";
import {
  useGetEventsQuery,
  useCreateEventMutation,
} from "@/api/businessEventApi";
import {
  useGetBusinessSalesStatsQuery,
  useGetSalesQuery,
  useGetBusinessTimelineQuery,
  useGetBusinessDebtTimelineQuery,
} from "@/api/salesApi";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { formatPrice } from "@/utils/formaPrice";
import { useLoadScript, GoogleMap, Marker } from "@react-google-maps/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Building,
  User as UserIcon,
  Tag,
  AtSign,
  Smartphone,
  Info,
} from "lucide-react";

// --- Components ---

// Fixed: Explicitly made children optional in Badge props to resolve TypeScript "missing children" errors at call sites
const Badge = ({ children, variant = "default" }) => {
  const styles = {
    default: "bg-zinc-800 text-zinc-400",
    outline: "border border-zinc-800 text-zinc-500",
    gold: "border border-[#dba100]/50 text-[#dba100]",
  };
  return (
    <span
      className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${styles[variant]}`}
    >
      {children}
    </span>
  );
};

// Fixed: Explicitly made children optional in Card props to resolve TypeScript "missing children" errors at call sites
const Card = ({ children, className = "" }) => (
  <div
    className={`bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden ${className}`}
  >
    {children}
  </div>
);

const Progress = ({ value, color = "bg-[#dba100]" }) => (
  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
    <div
      className={`h-full ${color} transition-all duration-500`}
      style={{ width: `${value}%` }}
    />
  </div>
);

// --- Main Dashboard Component ---

const goldColor = "#dba100";
const PIE_COLORS = ["#dba100", "#10b981", "#3b82f6", "#8b5cf6", "#f43f5e"];

const chartConfig = {
  amount: {
    label: "Monto",
  },
  quantity: {
    label: "Cantidad",
  }
};

const areaChartConfig = {
  amount: {
    label: "Inversión",
    color: "#dba100"
  }
};

export default function BusinessProfile() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("Timeline de Actividad");
  const [note, setNote] = useState("");
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_APP_MAP_API_KEY,
    libraries: ["places"],
  });

  // Queries & Mutations
  const {
    data: entity,
    isLoading: isEntityLoading,
    isError: isEntityError,
  } = useGetBusinessEntityByIdQuery(id);

  const { data: eventsData, isLoading: isEventsLoading } = useGetEventsQuery({
    businessEntity: id,
    sort: "-createdAt",
  });

  const { data: statsData, isLoading: isStatsLoading } =
    useGetBusinessSalesStatsQuery(id);
  const { data: salesData, isLoading: isSalesLoading } = useGetSalesQuery({
    business: id,
    limit: 20,
  });
  const { data: timelineQueryData, isLoading: isTimelineLoading } = useGetBusinessTimelineQuery(id);
  const { data: debtTimelineData, isLoading: isDebtLoading } = useGetBusinessDebtTimelineQuery(id);
  
  const stats = statsData?.data || {};
  const timelineChartData = timelineQueryData?.timeline || [];
  const debtChartData = debtTimelineData?.timeline || [];

  // --- Financial Risk Logic ---
  const paymentStats = stats?.payment || { cash: 0, transfer: 0, debt: 0 };
  const totalRevenueLife = stats?.totalRevenue || 0;
  
  const paymentData = [
    { name: "Efectivo", amount: paymentStats.cash || 0, fill: "#10b981" },
    { name: "Banco", amount: paymentStats.transfer || 0, fill: "#3b82f6" },
    { name: "Deuda", amount: paymentStats.debt || 0, fill: "#ef4444" },
  ].filter(p => p.amount > 0);

  const debtRatio = totalRevenueLife > 0 ? (paymentStats.debt / totalRevenueLife) * 100 : 0;
  
  const daysSinceLastSale = stats.lastSaleDate 
    ? Math.floor((new Date() - new Date(stats.lastSaleDate)) / (1000 * 60 * 60 * 24)) 
    : 0;

  let riskLevel = "Bajo Riesgo";
  let riskColor = "text-emerald-500";
  let riskBg = "bg-emerald-500/10";
  let riskBorder = "border-emerald-500/20";
  let RiskIcon = ShieldCheck;

  const hasSignificantDebt = paymentStats.debt > 0;

  if (hasSignificantDebt && daysSinceLastSale > 60) {
    riskLevel = "Riesgo Crítico / Incobrable";
    riskColor = "text-red-600 font-black underline decoration-red-500/50 underline-offset-4";
    riskBg = "bg-red-950/40 border-red-500/40 animate-pulse";
    riskBorder = "border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.1)]";
    RiskIcon = AlertTriangle;
  } else if (debtRatio > 30 || (hasSignificantDebt && daysSinceLastSale > 30)) {
    riskLevel = "Alto Riesgo";
    riskColor = "text-red-500";
    riskBg = "bg-red-500/10";
    riskBorder = "border-red-500/20";
    RiskIcon = AlertTriangle;
  } else if (debtRatio >= 10 || (hasSignificantDebt && daysSinceLastSale > 15)) {
    riskLevel = "Riesgo Medio";
    riskColor = "text-amber-500";
    riskBg = "bg-amber-500/10";
    riskBorder = "border-amber-500/20";
    RiskIcon = AlertTriangle;
  }

  const paymentChartConfig = {
    amount: { label: "Monto" }
  };

  const debtCurveConfig = {
    debt: { label: "Deuda Diaria", color: "#ef4444" }
  };
  // -----------------------------

  const [createEvent, { isLoading: isCreatingEvent }] =
    useCreateEventMutation();

  const handleRegisterActivity = async () => {
    if (!note.trim()) return;
    try {
      await createEvent({
        businessEntity: id,
        eventType: "note",
        title: "Nota de Seguimiento",
        description: note,
        source: "manual",
      }).unwrap();
      setNote("");
    } catch (err) {
      console.error("Error al registrar actividad:", err);
    }
  };

  const timelineData = eventsData?.events || [];

  if (isEntityLoading) return <DRLoading />;

  if (isEntityError || !entity) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-red-500">
        <p>No se encontró el perfil de negocio o ocurrió un error.</p>
        <button
          onClick={() => navigate("/intelligence/matrix")}
          className="mt-4 px-4 py-2 bg-zinc-800 text-white rounded-lg hover:bg-zinc-700 transition-colors"
        >
          Volver a la Matriz
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 selection:bg-[#dba100] selection:text-black p-8 bg-black min-h-screen text-zinc-300">
      {/* Internal Navigation / Breadcrumbs */}
      <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest">
        <button
          onClick={() => navigate("/dashboard")}
          className="text-zinc-500 hover:text-white transition-colors"
        >
          Dashboard
        </button>
        <span className="text-zinc-800">›</span>
        <button
          onClick={() => navigate("/intelligence/matrix")}
          className="text-zinc-500 hover:text-white transition-colors"
        >
          Client Matrix
        </button>
        <span className="text-zinc-800">›</span>
        <span className="text-[#dba100]">Perfil de Negocio 360°</span>
      </div>

      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="lg:col-span-3 p-6 flex flex-col md:flex-row items-center gap-6 bg-[#0a0a0a]">
          <div className="relative group">
            <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-[#dba100]/20 to-zinc-900 border border-zinc-800 flex items-center justify-center overflow-hidden">
              <img
                src="https://picsum.photos/seed/biz/400/400"
                alt="Logo de la Empresa"
                className="w-full h-full object-cover mix-blend-overlay opacity-60 group-hover:opacity-80 transition-opacity"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 border-2 border-[#dba100]/40 rotate-45 flex items-center justify-center">
                  <div className="w-8 h-8 border border-[#dba100]/60 rotate-45" />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-[#dba100] rounded-xl border-4 border-black flex items-center justify-center shadow-xl">
              <CheckCircle2 className="w-4 h-4 text-black stroke-[3]" />
            </div>
          </div>

          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
              <h2 className="text-3xl font-black tracking-tight text-white line-clamp-1">
                {entity.legalName}
              </h2>
              <Badge variant="gold">
                {entity.lifecycleStage || "Enterprise"}
              </Badge>
            </div>
            <div className="flex flex-wrap justify-center md:justify-start gap-5 text-zinc-500 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center shrink-0">
                  <Edit2 className="w-3 h-3" />
                </div>{" "}
                {entity.ownerName || "Sin Asignar"}
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-zinc-600 shrink-0" />{" "}
                {entity.city
                  ? `${entity.city}, ${entity.province}`
                  : "Ubicación no disponible"}
              </div>
              <div className="flex items-center gap-2 text-[#dba100] font-semibold uppercase tracking-tighter text-xs">
                <TrendingUp className="w-4 h-4 shrink-0" />{" "}
                {entity.isClient ? "Cliente Activo" : "Prospecto"}
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => navigate(`/intelligence/editar/${id}`)}
              className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-[#dba100] hover:border-[#dba100]/50 transition-all"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <a
              href={`mailto:${entity.contactEmail}`}
              className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-[#dba100] hover:border-[#dba100]/50 transition-all"
            >
              <Mail className="w-4 h-4" />
            </a>
            <a
              href={`https://wa.me/${entity.phone?.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-[#dba100] hover:border-[#dba100]/50 transition-all"
            >
              <Phone className="w-4 h-4" />
            </a>
            <button
              onClick={() => setIsDetailModalOpen(true)}
              className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-[#dba100] hover:border-[#dba100]/50 transition-all"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </Card>

        <Card className="p-6 flex flex-col items-center justify-center text-center bg-[#0a0a0a]">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4">
            Salud General
          </span>
          <div className="relative w-28 h-28 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r="16"
                fill="none"
                className="stroke-zinc-800"
                strokeWidth="3"
              />
              <circle
                cx="18"
                cy="18"
                r="16"
                fill="none"
                className="stroke-[#dba100]"
                strokeWidth="3"
                strokeDasharray={`${entity.healthScore || 0}, 100`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-black text-white">
                {entity.healthScore || 0}
                <span className="text-sm font-medium text-zinc-500">%</span>
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-[10px] font-bold text-emerald-500">
            <TrendingUp className="w-3 h-3" />{" "}
            {entity.healthScore >= 80 ? "Salud Óptima" : "Atención Requerida"}
          </div>
        </Card>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 group hover:border-red-500/30 transition-colors">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">
            Deuda Total (Pendiente)
          </span>
          <div className="text-2xl font-bold text-red-500 tracking-tight">
            {isStatsLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-zinc-600" />
            ) : (
              formatPrice(stats.payment?.debt || 0)
            )}
          </div>
          <span className="text-xs text-zinc-500 font-bold tracking-tight">
            Riesgo: {riskLevel}
          </span>
        </Card>

        <Card className="p-5 group hover:border-[#dba100]/30 transition-colors">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">
            Ingresos Totales (Real)
          </span>
          <div className="text-2xl font-bold text-white tracking-tight">
            {isStatsLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-zinc-600" />
            ) : (
              formatPrice(stats.totalRevenue || 0)
            )}
          </div>
          <span className="text-xs text-zinc-500 font-bold tracking-tight">
            {stats.salesCount || 0} Ventas registradas
          </span>
        </Card>

        <Card className="p-5 group hover:border-[#dba100]/30 transition-colors">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">
            Última Venta
          </span>
          <div className="text-2xl font-bold text-white tracking-tight">
            {stats.lastSaleDate
              ? formatDistanceToNow(new Date(stats.lastSaleDate), {
                  addSuffix: true,
                  locale: es,
                })
              : "Sin ventas"}
          </div>
          <span className="text-xs text-zinc-400 font-medium lowercase first-letter:uppercase">
            Ticket Promedio: {formatPrice(stats.avgTicket || 0)}
          </span>
        </Card>

        <Card className="p-5 group hover:border-emerald-500/30 transition-colors">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">
            Rentabilidad Neta (Real)
          </span>
          <div className="text-2xl font-bold text-emerald-500 tracking-tight">
            {isStatsLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-zinc-600" />
            ) : (
              formatPrice(stats.totalProfit || 0)
            )}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-2 py-0.5 bg-zinc-800 text-zinc-400 text-[10px] font-bold rounded">
              Margen: {stats.totalRevenue ? ((stats.totalProfit / stats.totalRevenue) * 100).toFixed(1) : 0}%
            </span>
            {stats.firstSaleDate && (
              <span className="text-[10px] italic text-zinc-600">
                Desde: {new Date(stats.firstSaleDate).getFullYear()}
              </span>
            )}
          </div>
        </Card>
      </div>

      {/* Main Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-8">
        {/* Timeline & Content (Left) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex border-b border-zinc-800">
            {[
              "Timeline de Actividad",
              "Insights de Estrategia",
              "Libro Mayor Financiero",
              "Documentos",
            ].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-4 text-xs font-bold uppercase tracking-widest transition-all relative ${
                  activeTab === tab
                    ? "text-white"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#dba100]" />
                )}
              </button>
            ))}
          </div>

          {activeTab === "Timeline de Actividad" && (
            <div className="space-y-8">
              {/* Logger */}
              <Card className="p-4 bg-zinc-950/50">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                    <Edit2 className="w-4 h-4 text-zinc-600" />
                  </div>
                  <div className="flex-1">
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Registro rápido: Nota, llamada o resultado de visita..."
                      className="w-full bg-transparent border-none text-sm text-zinc-100 placeholder:text-zinc-700 resize-none focus:ring-0 min-h-[40px]"
                    />
                    <div className="flex items-center justify-between pt-4 mt-2 border-t border-zinc-900">
                      <div className="flex gap-1">
                        <button className="p-1.5 text-zinc-600 hover:text-yellow-500 transition-colors">
                          <Calendar className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 text-zinc-600 hover:text-yellow-500 transition-colors">
                          <Mic className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 text-zinc-600 hover:text-yellow-500 transition-colors">
                          <Paperclip className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        onClick={handleRegisterActivity}
                        disabled={!note.trim() || isCreatingEvent}
                        className="px-4 py-1.5 bg-zinc-800 text-white text-[10px] font-black uppercase rounded-lg hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                      >
                        {isCreatingEvent && (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        )}
                        Registrar Actividad
                      </button>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Tendencia Historica (Línea de Vida) */}
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-6">
                  <TrendingUp className="w-5 h-5 text-[#dba100]" />
                  <div>
                    <h3 className="text-sm font-black text-white">Línea de Vida Financiera</h3>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Dinámica en los últimos 12 meses</p>
                  </div>
                </div>
                
                {isTimelineLoading ? (
                  <div className="h-48 flex justify-center items-center">
                    <Loader2 className="w-6 h-6 animate-spin text-zinc-600" />
                  </div>
                ) : timelineChartData.length > 0 ? (
                  <div className="h-64 w-full">
                    <ChartContainer config={areaChartConfig} className="w-full h-full">
                      <AreaChart data={timelineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="fillAmount" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#dba100" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#dba100" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                        <XAxis 
                          dataKey="period" 
                          tickLine={false} 
                          axisLine={false} 
                          tickMargin={10} 
                          tick={{ fill: "#71717a", fontSize: 10, fontWeight: 700 }} 
                        />
                        <YAxis 
                          tickLine={false} 
                          axisLine={false} 
                          tickFormatter={(value) => `$${value >= 1000 ? (value / 1000).toFixed(0) + 'k' : value}`}
                          tick={{ fill: "#71717a", fontSize: 10, fontWeight: 700 }}
                        />
                        <ChartTooltip
                          cursor={true}
                          content={
                            <ChartTooltipContent
                              formatter={(value, name, item) => (
                                <div className="flex flex-col gap-1">
                                  <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-[#dba100]" />
                                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest">Inversión</span>
                                    <span className="text-xs font-black text-white ml-2">{formatPrice(value)}</span>
                                  </div>
                                  <span className="text-[10px] text-zinc-500 font-medium pl-4">{item.payload.orders} pedidos registrados</span>
                                </div>
                              )}
                            />
                          }
                        />
                        <Area
                          type="monotone"
                          dataKey="amount"
                          stroke="#dba100"
                          strokeWidth={2}
                          fill="url(#fillAmount)"
                        />
                      </AreaChart>
                    </ChartContainer>
                  </div>
                ) : (
                  <div className="h-32 flex items-center justify-center border border-dashed border-zinc-800 rounded-xl">
                    <span className="text-xs text-zinc-600 uppercase font-bold tracking-widest">Sin historial suficiente</span>
                  </div>
                )}
              </Card>

              {/* Vertical Timeline */}
              <div className="relative pl-12 space-y-10">
                <div className="absolute left-[19px] top-2 bottom-2 w-px bg-zinc-800" />
                {isEventsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-zinc-600" />
                  </div>
                ) : timelineData.length === 0 ? (
                  <div className="p-8 text-center border border-dashed border-zinc-800 rounded-xl text-zinc-600 text-xs font-bold uppercase tracking-widest">
                    No hay actividad registrada aún
                  </div>
                ) : (
                  timelineData.map((item) => (
                    <div key={item._id} className="relative group">
                      <div className="absolute -left-12 w-10 h-10 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center z-10 group-hover:border-[#dba100]/50 transition-colors">
                        {item.eventType === "call" && (
                          <PhoneCall className="w-4 h-4 text-[#dba100]" />
                        )}
                        {item.eventType === "visit" && (
                          <Store className="w-4 h-4 text-zinc-500" />
                        )}
                        {item.eventType === "contract" && (
                          <FileText className="w-4 h-4 text-zinc-500" />
                        )}
                        {item.eventType === "note" && (
                          <Edit2 className="w-4 h-4 text-emerald-500" />
                        )}
                        {item.eventType === "status_change" && (
                          <Zap className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                      <Card className="p-5 group-hover:bg-zinc-900/40 transition-colors border-zinc-800/50">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="text-sm font-black text-white">
                            {item.title}
                          </h4>
                          <span className="text-[10px] font-mono text-zinc-500">
                            {formatDistanceToNow(new Date(item.createdAt), {
                              addSuffix: true,
                              locale: es,
                            })}
                          </span>
                        </div>
                        <p className="text-sm text-zinc-500 leading-relaxed mb-4">
                          {item.description}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex gap-2">
                            <span className="px-2 py-0.5 bg-zinc-800 text-zinc-500 text-[9px] font-black rounded uppercase">
                              {item.source}
                            </span>
                            {item.newLifecycleStage && (
                              <Badge variant="gold">
                                {item.newLifecycleStage}
                              </Badge>
                            )}
                          </div>
                          <span className="text-[9px] font-bold text-zinc-700 uppercase">
                            Por {item.performedBy?.name || "Sistema"}
                          </span>
                        </div>
                      </Card>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "Insights de Estrategia" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4 border-l-4 border-emerald-500 bg-emerald-500/5">
                  <h4 className="text-[10px] font-black uppercase text-emerald-500 mb-2">
                    Oportunidad de Upsell
                  </h4>
                  <p className="text-xs text-zinc-400">
                    El cliente ha incrementado su volumen de pedidos en un 25%
                    el último mes. Se recomienda ofrecer el plan anual.
                  </p>
                </Card>
                <Card className="p-4 border-l-4 border-amber-500 bg-amber-500/5">
                  <h4 className="text-[10px] font-black uppercase text-amber-500 mb-2">
                    Riesgo de Churn
                  </h4>
                  <p className="text-xs text-zinc-400">
                    Baja interacción en los canales digitales en los últimos 15
                    días. Se sugiere una llamada de cortesía.
                  </p>
                </Card>
              </div>

              {/* Curva de Deuda (Last 100 Days) */}
              <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-red-500" />
                    <div>
                      <h3 className="text-sm font-black text-white">Comportamiento de Deuda</h3>
                      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Mapa de calor - últimos 100 días</p>
                    </div>
                  </div>
                  <div className="px-2 py-1 bg-red-500/10 border border-red-500/20 rounded text-[9px] font-black text-red-500 uppercase">
                    Frecuencia Diaria
                  </div>
                </div>

                {isDebtLoading ? (
                  <div className="h-48 flex justify-center items-center">
                    <Loader2 className="w-6 h-6 animate-spin text-zinc-600" />
                  </div>
                ) : debtChartData.length > 0 ? (
                  <div className="h-64 w-full">
                    <ChartContainer config={debtCurveConfig} className="w-full h-full">
                      <AreaChart data={debtChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="fillDebt" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                        <XAxis 
                          dataKey="displayDate" 
                          tickLine={false} 
                          axisLine={false} 
                          tickMargin={10} 
                          tick={{ fill: "#71717a", fontSize: 10, fontWeight: 700 }} 
                          interval={14} // Mostrar cada 2 semanas aprox
                        />
                        <YAxis 
                          tickLine={false} 
                          axisLine={false} 
                          tickFormatter={(value) => `$${value >= 1000 ? (value / 1000).toFixed(0) + 'k' : value}`}
                          tick={{ fill: "#71717a", fontSize: 10, fontWeight: 700 }}
                        />
                        <ChartTooltip
                          cursor={true}
                          content={
                            <ChartTooltipContent
                              formatter={(value) => (
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 rounded-full bg-red-500" />
                                  <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest">Deuda</span>
                                  <span className="text-xs font-black text-white ml-2">{formatPrice(value)}</span>
                                </div>
                              )}
                            />
                          }
                        />
                        <Area
                          type="monotone"
                          dataKey="debt"
                          stroke="#ef4444"
                          strokeWidth={2}
                          fill="url(#fillDebt)"
                        />
                      </AreaChart>
                    </ChartContainer>
                  </div>
                ) : (
                  <div className="h-44 flex items-center justify-center border border-dashed border-zinc-800 rounded-xl">
                    <span className="text-xs text-zinc-600 uppercase font-bold tracking-widest">Sin deudas recientes</span>
                  </div>
                )}
              </Card>

              <button className="w-full p-4 border border-dashed border-zinc-800 rounded-xl flex items-center justify-center gap-3 text-zinc-500 hover:text-white hover:border-[#dba100]/50 transition-all bg-zinc-900/20">
                <BrainCircuit className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Generar Análisis Estratégico con IA
                </span>
              </button>
            </div>
          )}

          {activeTab === "Libro Mayor Financiero" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-zinc-900/30 p-4 rounded-xl border border-zinc-800">
                <div>
                  <span className="text-[10px] font-black text-zinc-500 uppercase block">
                    Saldo Total Pendiente
                  </span>
                  <div className="text-2xl font-black text-white">
                    {formatPrice(stats.payment?.debt || 0)}
                  </div>
                </div>
                <button className="px-4 py-2 bg-[#dba100] text-black text-[10px] font-black uppercase rounded-lg">
                  Nueva Transacción
                </button>
              </div>

              <Card>
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-950 text-zinc-500 font-black uppercase tracking-widest border-b border-zinc-800">
                    <tr>
                      <th className="px-6 py-4">Fecha</th>
                      <th className="px-6 py-4">Productos</th>
                      <th className="px-6 py-4">Total</th>
                      <th className="px-6 py-4">Estado Pago</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-900 text-zinc-300">
                    {isSalesLoading ? (
                      <tr>
                        <td colSpan="4" className="px-6 py-8 text-center">
                          <Loader2 className="w-6 h-6 animate-spin mx-auto text-zinc-700" />
                        </td>
                      </tr>
                    ) : salesData?.data?.sales?.length > 0 ? (
                      salesData.data.sales.map((sale) => (
                        <tr
                          key={sale._id}
                          className="hover:bg-zinc-900/40 transition-colors"
                        >
                          <td className="px-6 py-4 font-bold">
                            {new Date(sale.saleDate).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-zinc-500 font-medium">
                            {sale.items?.length || 0} ítems
                          </td>
                          <td className="px-6 py-4 font-black text-white">
                            {formatPrice(sale.totals?.amount || 0)}
                          </td>
                          <td className="px-6 py-4 flex items-center gap-2">
                            <Badge variant={sale.paid ? "gold" : "default"}>
                              {sale.paid ? "PAGADO" : "PENDIENTE"}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="4"
                          className="px-6 py-12 text-center text-zinc-600 font-bold uppercase tracking-widest"
                        >
                          No se encontraron registros de ventas
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </Card>
            </div>
          )}

          {activeTab === "Documentos" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <button className="flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed border-zinc-800 rounded-2xl hover:border-[#dba100]/50 hover:bg-[#dba100]/5 transition-all text-zinc-600 hover:text-[#dba100]">
                  <Paperclip className="w-6 h-6" />
                  <span className="text-[9px] font-black uppercase tracking-widest text-center">
                    Subir Documento
                  </span>
                </button>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block mb-4">
                  Archivos Recientes
                </span>
                <div className="flex items-center justify-center p-12 bg-zinc-950/20 rounded-2xl border border-zinc-800 italic text-zinc-600 text-xs">
                  La biblioteca de documentos está vacía para este negocio.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar (Right) */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Comportamiento de Pago y Riesgo Bancario */}
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Wallet className="w-5 h-5 text-[#dba100]" />
              <h3 className="text-[10px] font-black uppercase tracking-widest text-[#dba100]">
                Riesgo y Pagos
              </h3>
            </div>
            
            <div className={`flex items-center gap-3 p-3 mb-4 rounded-xl border ${riskBg} ${riskBorder}`}>
              <RiskIcon className={`w-6 h-6 ${riskColor}`} />
              <div>
                <h4 className={`text-xs font-black uppercase tracking-widest ${riskColor}`}>
                  {riskLevel}
                </h4>
                <p className="text-[10px] text-zinc-400 font-medium">
                  Deuda histórica representa el <strong className="text-white">{debtRatio.toFixed(1)}%</strong>
                </p>
              </div>
            </div>

            {paymentData.length > 0 ? (
              <div className="h-44 w-full">
                <ChartContainer config={paymentChartConfig} className="mx-auto aspect-square max-h-[160px]">
                  <PieChart>
                    <ChartTooltip
                      cursor={false}
                      content={
                        <ChartTooltipContent
                          hideLabel
                          formatter={(value, name, item) => (
                            <div className="flex flex-col gap-1 w-full">
                              <span className="font-bold text-[11px] text-white truncate">{item.payload.name}</span>
                              <div className="flex justify-between items-center gap-4">
                                <span className="text-[10px] text-zinc-400">Total:</span>
                                <span className="text-[10px] text-white font-bold">{formatPrice(value)}</span>
                              </div>
                            </div>
                          )}
                        />
                      }
                    />
                    <Pie
                      data={paymentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={60}
                      paddingAngle={5}
                      dataKey="amount"
                      nameKey="name"
                      stroke="none"
                    >
                      {paymentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
              </div>
            ) : (
                <div className="h-24 flex items-center justify-center border border-dashed border-zinc-800 rounded-xl mb-4">
                  <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">Sin pagos registrados</span>
                </div>
            )}

            <div className="space-y-2 mt-4">
              {paymentData.map((p, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.fill }} />
                    <span className="text-zinc-300 font-medium text-[11px] uppercase tracking-widest">{p.name}</span>
                  </div>
                  <span className="text-white font-bold tracking-tight">{formatPrice(p.amount)}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* AI Radar */}
          <Card className="p-5 relative overflow-hidden bg-gradient-to-br from-[#dba100]/10 to-transparent border-[#dba100]/30">
            <BarChart3 className="absolute -right-4 -bottom-4 w-24 h-24 text-[#dba100]/10 rotate-12" />
            <div className="flex items-center gap-2 mb-4">
              <BrainCircuit className="w-5 h-5 text-[#dba100]" />
              <h3 className="text-[10px] font-black uppercase tracking-widest text-[#dba100]">
                Radar de Crecimiento IA
              </h3>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed mb-4">
              Alta probabilidad de{" "}
              <span className="text-[#dba100] font-bold">upsell en el Q3</span>{" "}
              basado en patrones de compra recientes y logs de visitas.
            </p>
            <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-900">
              <span className="text-[9px] font-black text-zinc-600 uppercase block mb-1">
                Acción Predictiva
              </span>
              <p className="text-xs font-semibold text-white">
                Presentar paquete logístico "Global Scale" antes del 15 de nov.
              </p>
            </div>
          </Card>

          {/* Mix de Compras */}
          {stats?.topProducts?.length > 0 && (
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <ShoppingBag className="w-5 h-5 text-[#dba100]" />
                <h3 className="text-[10px] font-black uppercase tracking-widest text-[#dba100]">
                  Mix de Compras (Top 5)
                </h3>
              </div>
              <div className="h-44 w-full">
                <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[180px]">
                  <PieChart>
                    <ChartTooltip
                      cursor={false}
                      content={
                        <ChartTooltipContent
                          hideLabel
                          formatter={(value, name, item) => (
                            <div className="flex flex-col gap-1 w-full">
                              <span className="font-bold text-[11px] text-white truncate max-w-[120px]">{item.payload.name}</span>
                              <div className="flex justify-between items-center w-full gap-4">
                                <span className="text-[10px] text-zinc-400">Inversión:</span>
                                <span className="text-[10px] text-white font-bold">{formatPrice(value)}</span>
                              </div>
                              <div className="flex justify-between items-center w-full gap-4">
                                <span className="text-[10px] text-zinc-400">Volumen:</span>
                                <span className="text-[10px] text-zinc-300">{item.payload.quantity} u.</span>
                              </div>
                            </div>
                          )}
                        />
                      }
                    />
                    <Pie
                      data={stats.topProducts.slice(0, 5)}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={5}
                      dataKey="amount"
                      nameKey="name"
                      stroke="none"
                    >
                      {stats.topProducts.slice(0, 5).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
              </div>
              <div className="space-y-2 mt-4">
                {stats.topProducts.slice(0, 5).map((prod, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-2 truncate pr-2">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                      <span className="text-zinc-300 truncate font-medium text-[11px] hover:text-white transition-colors cursor-default" title={prod.name}>{prod.name}</span>
                    </div>
                    <span className="text-white font-bold tracking-tight shrink-0">{formatPrice(prod.amount)}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Digital Link QR */}
          <Card className="p-6 bg-zinc-950 border-zinc-800 flex flex-col items-center">
            <div className="flex items-center gap-2 mb-6 w-full">
              <QrCode className="w-5 h-5 text-[#dba100]" />
              <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                Vinculación Digital
              </h3>
            </div>

            <div className="relative group">
              <div className="p-3 bg-white rounded-2xl shadow-[0_0_30px_rgba(255,255,255,0.05)] transition-all group-hover:scale-105 duration-300">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                    `${window.location.origin}/#/unirse/${id}`
                  )}&bgcolor=ffffff&color=000000`}
                  alt="QR de Vinculación"
                  className="w-40 h-40"
                />
              </div>
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center backdrop-blur-[2px]">
                <button
                  onClick={() => {
                    const url = `${window.location.origin}/#/unirse/${id}`;
                    navigator.clipboard.writeText(url);
                    Swal.fire({
                      toast: true,
                      position: "top-end",
                      icon: "success",
                      title: "Enlace copiado",
                      showConfirmButton: false,
                      timer: 2000,
                      background: "#18181b",
                      color: "#fff",
                    });
                  }}
                  className="bg-zinc-100 text-black text-[10px] font-black px-4 py-2 rounded-xl shadow-2xl active:scale-95 transition-all"
                >
                  COPIAR ENLACE
                </button>
              </div>
            </div>

            <p className="text-[10px] text-zinc-500 mt-6 text-center leading-relaxed font-medium">
              El cliente debe escanear este código para vincular su cuenta de{" "}
              <span className="text-zinc-300 font-bold">Google/Apple</span> y
              comenzar a comprar online.
            </p>
          </Card>

          {/* Compliance */}
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-6">
              <ShieldCheck className="w-5 h-5 text-zinc-500" />
              <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                Compliance y Crédito
              </h3>
            </div>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-end mb-2">
                  <span className="text-[10px] font-bold text-zinc-600 uppercase">
                    Uso de Límite de Crédito
                  </span>
                  <span className="text-xs font-black text-white">75%</span>
                </div>
                <Progress value={75} />
                <div className="flex justify-between mt-2 text-[9px] font-bold text-zinc-700">
                  <span>$0</span>
                  <span>$5M LÍMITE</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-zinc-900 p-3 rounded-lg border border-zinc-800">
                  <span className="text-[9px] font-bold text-zinc-600 uppercase block mb-1">
                    Estado Fiscal
                  </span>
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-emerald-500 uppercase">
                    <CheckCircle2 className="w-3 h-3" /> Verificado
                  </div>
                </div>
                <div className="bg-zinc-900 p-3 rounded-lg border border-zinc-800">
                  <span className="text-[9px] font-bold text-zinc-600 uppercase block mb-1">
                    Verificación KYC
                  </span>
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-zinc-500 uppercase">
                    <Loader2 className="w-3 h-3" /> Renovación
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Logística y Envíos */}
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-zinc-500" />
              <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                Logística y Envíos
              </h3>
            </div>
            <div className="space-y-4">
              <div className="flex flex-col gap-1 border-l-2 border-[#dba100] pl-3 py-1">
                <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">
                  Zona de Entrega Principal
                </p>
                <p className="text-xs text-white font-medium">
                  {entity.deliveryZone?.name || entity.deliveryZone || "No asignada explícitamente"}
                </p>
              </div>
              <div className="flex flex-col gap-1 border-l-2 border-zinc-800 pl-3 py-1">
                <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">
                  Dirección Base Registrada
                </p>
                <p className="text-xs text-zinc-400 font-medium">
                  {entity.address ? `${entity.address}, ${entity.city || ""}` : "Ubicación no guardada"}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* --- Modals --- */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="bg-zinc-950 border-zinc-800 text-white max-w-2xl rounded-3xl p-0 overflow-hidden shadow-2xl">
          <div className="h-48 relative">
            {isLoaded && entity.location?.lat ? (
              <GoogleMap
                mapContainerStyle={{ width: "100%", height: "100%" }}
                center={{
                  lat: entity.location.lat,
                  lng: entity.location.lng,
                }}
                zoom={15}
                options={{
                  disableDefaultUI: true,
                  styles: [
                    {
                      elementType: "geometry",
                      stylers: [{ color: "#242f3e" }],
                    },
                    {
                      elementType: "labels.text.stroke",
                      stylers: [{ color: "#242f3e" }],
                    },
                    {
                      elementType: "labels.text.fill",
                      stylers: [{ color: "#746855" }],
                    },
                  ],
                }}
              >
                <Marker
                  position={{
                    lat: entity.location.lat,
                    lng: entity.location.lng,
                  }}
                />
              </GoogleMap>
            ) : (
              <div className="w-full h-full bg-zinc-900 flex items-center justify-center text-zinc-700">
                <MapPin className="w-12 h-12 opacity-20" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent" />
            <div className="absolute bottom-6 left-8 flex items-end gap-4">
              <div className="w-20 h-20 rounded-2xl bg-black border border-zinc-800 flex items-center justify-center shadow-2xl overflow-hidden">
                <Building className="w-8 h-8 text-[#dba100]" />
              </div>
              <div className="pb-1">
                <h3 className="text-2xl font-black tracking-tight">
                  {entity.legalName}
                </h3>
                <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">
                  {entity.entityType === "business"
                    ? "Negocio / Empresa"
                    : "Particular / Persona"}
                </p>
              </div>
            </div>
          </div>

          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#dba100] flex items-center gap-2">
                  <Info className="w-3 h-3" /> Datos de Identidad
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                      <Tag className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    <div>
                      <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest">
                        Identificación Fiscal
                      </p>
                      <p className="text-sm font-medium text-zinc-300">
                        {entity.taxId || "No registrado"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                      <UserIcon className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    <div>
                      <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest">
                        Responsable / Dueño
                      </p>
                      <p className="text-sm font-medium text-zinc-300">
                        {entity.ownerName || "Sin asignar"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#dba100] flex items-center gap-2">
                  <Smartphone className="w-3 h-3" /> Contacto Directo
                </h4>
                <div className="space-y-3">
                  <a
                    href={
                      entity.phone
                        ? `https://wa.me/${entity.phone.replace(/\D/g, "")}`
                        : "#"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center gap-3 group/item transition-colors ${
                      entity.phone
                        ? "hover:bg-emerald-500/5 p-2 -m-2 rounded-xl"
                        : "pointer-events-none"
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 group-hover/item:bg-emerald-500/20 transition-colors">
                      <Phone className="w-3.5 h-3.5 text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest">
                        WhatsApp Comercial
                      </p>
                      <p className="text-sm font-medium text-zinc-300 group-hover/item:text-emerald-400 transition-colors">
                        {entity.phone || "Sin teléfono"}
                      </p>
                    </div>
                  </a>
                  <a
                    href={
                      entity.contactEmail
                        ? `mailto:${entity.contactEmail}`
                        : "#"
                    }
                    className={`flex items-center gap-3 group/item transition-colors ${
                      entity.contactEmail
                        ? "hover:bg-blue-500/5 p-2 -m-2 rounded-xl"
                        : "pointer-events-none"
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0 group-hover/item:bg-blue-500/20 transition-colors">
                      <AtSign className="w-3.5 h-3.5 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest">
                        Correo Electrónico
                      </p>
                      <p className="text-sm font-medium text-zinc-300 break-all group-hover/item:text-blue-400 transition-colors">
                        {entity.contactEmail || "Sin email registrado"}
                      </p>
                    </div>
                  </a>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#dba100] flex items-center gap-2">
                  <MapPin className="w-3 h-3" /> Ubicación Física
                </h4>
                <a
                  href={
                    entity.location?.lat
                      ? `https://www.google.com/maps/search/?api=1&query=${entity.location.lat},${entity.location.lng}`
                      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          `${entity.address}, ${entity.city}, ${entity.province}`
                        )}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl space-y-3 block hover:bg-zinc-900 hover:border-[#dba100]/30 transition-all group/loc"
                >
                  <div className="flex gap-3">
                    <MapPin className="w-4 h-4 text-zinc-600 shrink-0 mt-0.5 group-hover/loc:text-[#dba100] transition-colors" />
                    <div>
                      <p className="text-sm font-bold text-white tracking-tight group-hover/loc:text-[#dba100] transition-colors">
                        {entity.address || "Dirección no especificada"}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {entity.city}, {entity.province}
                      </p>
                      {entity.postalCode && (
                        <p className="text-[10px] text-zinc-700 mt-1 uppercase font-bold">
                          CP {entity.postalCode}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="pt-2 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-[#dba100] opacity-0 group-hover/loc:opacity-100 transition-opacity">
                    Abrir en Google Maps{" "}
                    <ArrowLeft className="w-3 h-3 rotate-180" />
                  </div>
                </a>
              </div>

              <div className="p-4 bg-zinc-900/30 rounded-2xl border border-zinc-800/50 italic text-[10px] text-zinc-500 leading-relaxed">
                "Esta información es privada del sistema y solo visible para
                administradores y preventistas autorizados."
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
